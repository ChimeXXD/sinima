// Parser and reader for Veezi sessions pages (ticketing.eu.veezi.com/sessions/?siteToken=...), the
// booking engine Silverbird and Filmworld use. Its dates carry no year ("Wednesday 11, November")
// and its times are on a 12-hour clock ("6:35 PM"), so the caller says which day the page was read.
import * as cheerio from "cheerio";
import { presaleDays } from "../../src/lib/data/coming.ts";
import { eveningDayKey, lagosLocalToUtc } from "../../src/lib/time/lagos.ts";
import { clock12, dateNearest, lagosDay, monthNumber, withinDays, type Day } from "./dates.ts";
import { clean, type ParsedPage, type RawShowing, type Reader } from "./raw.ts";

const DATE = /^([A-Za-z]+) (\d{1,2}), ([A-Za-z]+)$/;
/** Veezi's placeholder for a film not yet classified. */
const NOT_RATED = "TBC";
/** What Veezi says on a sessions page with nothing on (Silverbird Galleria since 6 Nov 2026). */
const NOTHING_ON = "No shows currently scheduled";
const VEEZI_HOST = "ticketing.eu.veezi.com";
/** What Veezi writes beside a sold-out time, in place of its link. */
const SOLD_OUT = /\bsold\s*out\b/i;

/**
 * "Wednesday 11, November" as a full date: the year that puts it nearest the day the page was read
 * (a listing looks ahead, but a late show read just after New Year is still December's), or the
 * year after it when only that one's weekday agrees (a booking date more than six months ahead).
 */
function fullDate(text: string, readOn: Day): Day {
  const found = DATE.exec(text);
  const month = found ? monthNumber(found[3] as string) : 0;
  if (!found || month === 0) throw new Error(`Veezi page: cannot read the date "${text}"`);
  try {
    return dateNearest({ month, day: Number(found[2]), weekday: found[1] as string }, readOn);
  } catch (error) {
    const reason = error instanceof Error ? error.message.replace(/^\d+ [A-Za-z]+ /, "") : String(error);
    throw new Error(`Veezi page: "${text}" ${reason}`);
  }
}

/** "6:35 PM" to 18:35; "12:05 AM" is five past midnight. */
function clock(text: string): { hour: number; minute: number } {
  const time = clock12(text);
  if (!time) throw new Error(`Veezi page: cannot read the time "${text}"`);
  return time;
}

export function parseVeeziSessions(html: string, options: { cinemaId: string; readOn: Day }): ParsedPage {
  const $ = cheerio.load(html);
  const films = $("#sessionsByDateConent .film");
  if (films.length === 0) {
    // A page that says nothing is on is a real answer; anything else means the layout moved.
    if (clean($("p.empty").text()) === NOTHING_ON) return { showings: [], builtAt: null };
    throw new Error("Veezi page: no films found. Has the page layout changed?");
  }

  const showings: RawShowing[] = [];
  films.each((_, film) => {
    const filmTitle = clean($(film).find("h3.title").text());
    if (!filmTitle) throw new Error("Veezi page: a film has no title.");
    const censor = clean($(film).find(".censor").first().text());
    $(film).find(".date-container").each((_, container) => {
      const date = fullDate(clean($(container).find("h4.date").text()) ?? "", options.readOn);
      const day: RawShowing[] = [];
      $(container).find(".session-times li").each((_, session) => {
        const bookingUrl = clean($(session).find("a").attr("href"));
        // A sold-out time has no link and says "SOLD OUT" beside it (Jabi, 15 Dec 2026): Closed (D-204, D-208).
        const soldOut = bookingUrl === null && SOLD_OUT.test($(session).text());
        day.push({
          cinemaId: options.cinemaId,
          filmTitle,
          rating: censor === NOT_RATED ? null : censor,
          startsAt: lagosLocalToUtc({ ...date, ...clock(clean($(session).find("time").text()) ?? "") }),
          format: null,
          bookingUrl,
          ...(soldOut ? { closed: true as const } : {}),
        });
      });
      // Two screens can start a film at the same time, one sold out and one not: the time is still on
      // sale, so the open one stands for it (one showing per time, pipeline.ts).
      const open = new Set(day.filter((row) => !row.closed).map((row) => row.startsAt));
      showings.push(...day.filter((row) => !row.closed || !open.has(row.startsAt)));
    });
  });
  return { showings, builtAt: null };
}

/** The siteToken of a Veezi sessions page's address; throws for any other address (a /purchase/ page is never read). */
export function veeziSiteToken(cinemaId: string, url: string): string {
  const parsed = URL.canParse(url) ? new URL(url) : null;
  const token = parsed?.searchParams.get("siteToken");
  if (!parsed || parsed.protocol !== "https:" || parsed.host !== VEEZI_HOST || parsed.pathname !== "/sessions/" || !token) {
    throw new Error(`${cinemaId}: ${url} is not a Veezi sessions page with a siteToken. Not read.`);
  }
  return token;
}

/**
 * Throws unless every booking link is a Veezi https link carrying this cinema's own siteToken:
 * Silverbird and Filmworld share Veezi's host, so the host alone does not say whose link it is.
 */
function checkLinks(page: ParsedPage, cinemaId: string, token: string): void {
  for (const { bookingUrl } of page.showings) {
    if (bookingUrl === null) continue;
    const link = URL.canParse(bookingUrl) ? new URL(bookingUrl) : null;
    if (!link || link.protocol !== "https:" || link.host !== VEEZI_HOST || link.searchParams.get("siteToken") !== token) {
      throw new Error(`Veezi page for ${cinemaId}: a booking link (${bookingUrl}) is not this cinema's (siteToken ${token}). Not read.`);
    }
  }
}

/**
 * Every cinema's sessions page, one request each, read as of today in Lagos (Abuja's clock too). The
 * page lists every date it sells, so the shown days are kept, and also each coming film's first
 * PRESALE_DAYS days (its tickets on sale, D-194, D-199): on 10 Dec 2026 Silverbird SEC and Jabi sold
 * Doomsday and Dune for 17-24 Dec while Sinima showed none in Abuja (D-205). The pipeline keeps a
 * row past the shown days only for a coming film on those days.
 */
export const readVeezi: Reader = async ({ now, days, fetchText, pages, openings = [] }) => {
  const entries = Object.entries(pages).map(([cinemaId, url]) => ({ cinemaId, url, token: veeziSiteToken(cinemaId, url) }));
  const onSale = new Set(openings.flatMap(presaleDays));
  const read: ParsedPage[] = [];
  for (const { cinemaId, url, token } of entries) {
    const page = parseVeeziSessions(await fetchText(url), { cinemaId, readOn: lagosDay(now) });
    checkLinks(page, cinemaId, token);
    const shown = new Set(withinDays(page.showings, now, days));
    read.push({ ...page, showings: page.showings.filter((row) => shown.has(row) || onSale.has(eveningDayKey(row.startsAt))) });
  }
  return read;
};

/**
 * Filmworld's sessions page (21 Nov 2026): read like Silverbird's, except that a page listing nothing
 * is a failed read. Filmworld's page says "No shows currently scheduled" in the small hours while its
 * programme runs (17 Nov, 01:18 and 02:52 Lagos), so an empty page keeps the last good times (D-119).
 */
export const readVeeziProgramme: Reader = async (context) => {
  const read = await readVeezi(context); // one page per cinema, in the order they were given
  const ids = Object.keys(context.pages);
  read.forEach((page, i) => {
    if (page.showings.length === 0) throw new Error(`${ids[i]}: the page lists no showings ("${NOTHING_ON}"); its last good times are kept.`);
  });
  return read;
};
