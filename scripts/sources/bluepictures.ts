// Parser and reader for Blue Pictures' home page (bluepicturesng.com, D-122). Its "Movies Now
// Showing" list gives each film's times with no date ("4:20pm & 6:20pm"), so they are read as
// today's only: what tomorrow brings is not on the page, and we never guess it (rule 8). Online
// sale is not confirmed, so there are no booking links.
import * as cheerio from "cheerio";
import { clock12, lagosDay, showStart } from "./dates.ts";
import { clean, type ParsedPage, type RawShowing, type Reader } from "./raw.ts";

const HEADING = "Movies Now Showing";
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** A time the page limits to some weekdays: "10:00am ( Fridays & Tuesdays)" (18 Dec 2026). */
const QUALIFIED = /([^\s&,/()]+)\s*\(([^)]*)\)/g;
const WEEKDAY = /\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*/gi;

/** The weekdays a "( Fridays & Tuesdays)" names, as 0 (Sunday) to 6, or null when it names none. */
function weekdaysIn(text: string): Set<number> | null {
  const named = [...text.matchAll(WEEKDAY)].map((found) => WEEKDAYS.indexOf((found[1] as string).toLowerCase()));
  return named.length === 0 ? null : new Set(named);
}

export function parseBluePictures(html: string, options: { cinemaId: string; now: string }): ParsedPage {
  const $ = cheerio.load(html);
  const heading = $("h2.title").filter((_, h2) => clean($(h2).text()) === HEADING).first();
  const items = heading.closest(".elementor-widget").nextAll(".elementor-widget-movie_list").first().find(".mb-movie-item");
  if (items.length === 0) throw new Error(`Blue Pictures page: no "${HEADING}" list found. Has the page layout changed?`);

  const today = lagosDay(options.now);
  const weekday = new Date(Date.UTC(today.year, today.month - 1, today.day)).getUTCDay();
  const showings: RawShowing[] = [];
  items.each((_, item) => {
    const filmTitle = clean($(item).find(".movie-title").text());
    if (!filmTitle) throw new Error("Blue Pictures page: a film has no title.");
    const text = clean($(item).find(".running-time").text()) ?? "";
    // A time with its weekdays in brackets is today's only on those days; any other bracket is not read.
    let unreadable = false;
    const kept: string[] = [];
    const rest = text.replace(QUALIFIED, (_, time: string, days: string) => {
      const on = weekdaysIn(days);
      if (on === null) unreadable = true;
      else if (on.has(weekday)) kept.push(time);
      return " & ";
    });
    const pieces = [...kept, ...rest.split(/\s*(?:&|,|\/|\band\b)\s*/i).filter((piece) => piece.trim() !== "")];
    const times = pieces.map(clock12);
    // Every time it gives is for other weekdays: nothing today.
    if (!unreadable && pieces.length === 0 && rest !== text) return;
    if (unreadable || times.length === 0 || times.some((time) => time === null)) throw new Error(`Blue Pictures page: cannot read the times "${text}" for "${filmTitle}"`);
    for (const time of times) showings.push({ cinemaId: options.cinemaId, filmTitle, rating: null, startsAt: showStart(today, time!), format: null, bookingUrl: null });
  });
  return { showings, builtAt: null };
}

/** The one home page; `days` does not apply, as the page only gives today's times. */
export const readBluePictures: Reader = async ({ now, fetchText, pages }) => {
  const read: ParsedPage[] = [];
  for (const [cinemaId, url] of Object.entries(pages)) read.push(parseBluePictures(await fetchText(url), { cinemaId, now }));
  return read;
};
