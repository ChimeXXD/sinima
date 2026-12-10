// Filmhouse's times read by hand on its own site (D-200). Filmhouse's ticket system (CINEsync)
// turns our bot away, so the bot never reads it; a person opens each film's day pages
// (www.filmhouseng.com/movies/<page>/showtimes/<date>?location=<location>) in a browser and writes
// what they show into data/filmhouse-checked.json. This reader turns that file into rows and never
// touches the network. Each time is "HH:MM" on the day page it was listed on (a 12:45 AM on the
// 19 Dec page is 00:45 on 19 Dec), with " Closed" when Filmhouse marks it so.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { lagosDayKey, lagosLocalToUtc } from "../../src/lib/time/lagos.ts";
import { showStart } from "./dates.ts";
import type { ParsedPage, RawShowing, Reader } from "./raw.ts";

export const CHECKED_PATH = "data/filmhouse-checked.json";

const TIME = /^(\d{2}):(\d{2})( Closed)?$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z$/;
const PAGE = /^[a-z0-9-]+$/;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** How one site's hand check is read: its file, its film page names, each showing's link, and its late shows. */
type CheckedSite = {
  path: string;
  /** A film's page name on the site: Filmhouse's "dunepartthree-2026", a Reach film's id; `pageWord` names it in errors. */
  page: RegExp;
  pageWord: string;
  /** The booking link for a film's page on a day at a cinema, or an error saying why there is none. */
  link: (file: Record<string, unknown>, cinemaId: string, page: string, day: string) => string | Error;
  /** A time before 04:00 is the listed evening's late show, the next calendar day (Reach); else that day's own (Filmhouse, D-200). */
  lateShowsNextDay: boolean;
  /** Keys the file needs besides "checkedAt" and "films" (Filmhouse's "locations"). */
  needs: string[];
};

/** Filmhouse (D-200): the film's day page at the cinema's `?location=`, from the file's own "locations". */
const FILMHOUSE: CheckedSite = {
  path: CHECKED_PATH,
  page: PAGE,
  pageWord: "Filmhouse film page name",
  link: (file, cinemaId, page, day) => {
    const location = isRecord(file.locations) ? file.locations[cinemaId] : undefined;
    if (typeof location !== "string" || !PAGE.test(location)) return new Error(`${cinemaId} has no Filmhouse location in "locations"`);
    return `https://www.filmhouseng.com/movies/${page}/showtimes/${day}?location=${location}`;
  },
  lateShowsNextDay: false,
  needs: ["locations"],
};

/** The file's rows from today (Lagos) on, for `cinemas` (all when not given). Throws on anything it cannot read exactly. */
export function parseChecked(input: unknown, now: string, site: CheckedSite = FILMHOUSE, cinemas?: Set<string>): ParsedPage {
  const path = site.path;
  if (!isRecord(input)) throw new Error(`${path} is not an object`);
  const { checkedAt, films } = input;
  if (typeof checkedAt !== "string" || !UTC.test(checkedAt)) throw new Error(`${path}: checkedAt must be a UTC time, got ${JSON.stringify(checkedAt)}`);
  // A check from the future would outrank the other sources for ever (scripts/checkedFirst.ts).
  if (Date.parse(checkedAt) > Date.parse(now)) throw new Error(`${path}: checkedAt ${checkedAt} is after now (${now})`);
  if (!Array.isArray(films) || site.needs.some((key) => !isRecord(input[key]))) throw new Error(`${path} needs ${site.needs.map((key) => `"${key}" and `).join("")}a list of "films"`);
  const today = lagosDayKey(now);
  const showings: RawShowing[] = [];
  let past = 0;
  for (const film of films as unknown[]) {
    if (!isRecord(film) || typeof film.title !== "string" || !isRecord(film.days)) throw new Error(`${path}: each film needs a title and its days`);
    if (typeof film.page !== "string" || !site.page.test(film.page)) throw new Error(`${path}: ${JSON.stringify(film.page)} is not a ${site.pageWord}`);
    for (const [day, byCinema] of Object.entries(film.days)) {
      const date = DATE.exec(day);
      if (!date) throw new Error(`${path}: ${JSON.stringify(day)} is not a date (yyyy-mm-dd)`);
      if (!isRecord(byCinema)) throw new Error(`${path}: ${day} must map cinema ids to times`);
      for (const [cinemaId, times] of Object.entries(byCinema)) {
        // Every cinema's times are checked, also those another source reads: one bad line fails them all alike.
        if (!Array.isArray(times)) throw new Error(`${path}: ${cinemaId} on ${day} must be a list of times`);
        const found = times.map((time) => {
          const match = typeof time === "string" ? TIME.exec(time) : null;
          if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) throw new Error(`${path}: ${JSON.stringify(time)} at ${cinemaId} on ${day} is not "HH:MM" or "HH:MM Closed"`);
          return match;
        });
        if (cinemas && !cinemas.has(cinemaId)) continue;
        const bookingUrl = site.link(input, cinemaId, film.page, day);
        if (bookingUrl instanceof Error) throw new Error(`${path}: ${bookingUrl.message}`);
        const [year, month, dayOfMonth] = date.slice(1).map(Number) as [number, number, number];
        for (const time of found) {
          const clock = { hour: Number(time[1]), minute: Number(time[2]) };
          const startsAt = site.lateShowsNextDay ? showStart({ year, month, day: dayOfMonth }, clock) : lagosLocalToUtc({ year, month, day: dayOfMonth, ...clock });
          // By the day it starts: yesterday's page's 00:10 late show is tonight's, not a past one.
          if (lagosDayKey(startsAt) < today) {
            past += 1;
            continue;
          }
          showings.push({ cinemaId, filmTitle: film.title, rating: null, startsAt, format: null, bookingUrl, ...(time[3] ? { closed: true as const } : {}) });
        }
      }
    }
  }
  return { showings, builtAt: null, readAt: checkedAt, ...(past > 0 ? { notes: [`left out ${past} ${past === 1 ? "time" : "times"} on days before today`] } : {}) };
}

/** The hand-checked file under the run's root, as one page. */
export const readChecked: Reader = async ({ now, root = "." }) => [parseChecked(JSON.parse(readFileSync(join(root, CHECKED_PATH), "utf8")), now)];

export const REACH_CHECKED_PATH = "data/reach-checked.json";
const REACH_FILM = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * The Reach platform's cinemas (Nova, Ozone, Viva, Sky) read by hand (D-206): a coming film's own page
 * (<site>/movies/<id>?date=<day>) lists its times at every cinema of the chain for that day, while the
 * sites' day pages stop a week out, and Ozone refuses our bot (D-127). One file for every chain; each
 * source reads its own cinemas, whose site is the origin of their page in `cinemaPages`.
 */
export const readReachChecked: Reader = async ({ now, root = ".", pages }) => {
  const origins = new Map(Object.entries(pages).map(([cinemaId, url]) => [cinemaId, new URL(url).origin]));
  const site: CheckedSite = {
    path: REACH_CHECKED_PATH,
    page: REACH_FILM,
    pageWord: "Reach film id",
    link: (_file, cinemaId, page, day) => `${origins.get(cinemaId)}/movies/${page}?date=${day}`,
    lateShowsNextDay: true,
    needs: [],
  };
  return [parseChecked(JSON.parse(readFileSync(join(root, REACH_CHECKED_PATH), "utf8")), now, site, new Set(origins.keys()))];
};
