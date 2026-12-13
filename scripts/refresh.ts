// Refresh showtimes: read sources -> normalise -> validate -> write data/showtimes.json and the
// per-area files (SPEC §4, DATA §Per-area files).
//
//   node scripts/refresh.ts --fixtures [--now 2026-11-20T18:00:00Z]   sample data from tests/fixtures/ (D-20)
//   node scripts/refresh.ts --live                                     the cleared sources, read now, into data/live/ (D-116)
//   node scripts/refresh.ts --build                                    before a build: data/live/ if it is there, else sample data
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { CITIES } from "../src/lib/city.ts";
import { withoutShowingIds } from "../src/lib/data/showingId.ts";
import type { ShowtimesFile } from "../src/lib/data/types.ts";
import { EVENING_ENDS_HOUR, lagosDayKey, lagosLocalToUtc, lagosNoon, toLagos, utcMs, utcString } from "../src/lib/time/lagos.ts";
import { assemble, permittedSites, readJson, readSources, SAMPLE_PATHS } from "./assemble.ts";
import { comingTitle, sampleDay } from "./coming.ts";
import { LIVE_DIR, liveBuildFiles, refreshLive } from "./live.ts";
import { filmIdFromTitle, SAME_FILM_HINT, toSampleDays, type Batch } from "./pipeline.ts";
import { parseFilmhouseHome } from "./sources/filmhouse.ts";
import { parseLagocineCinema, parseLagocineDay } from "./sources/lagocine.ts";
import { parseVeeziSessions } from "./sources/veezi.ts";
import { politeBrowser } from "./sources/browser.ts";
import { politeFetcher, politeRules } from "./sources/polite.ts";
import type { ParsedPage } from "./sources/raw.ts";

/**
 * The most one public data file may weigh, gzipped. A page's HTML, CSS, JS, font and data share
 * 200 KB (D-28), and the empty app already takes 162, so data gets what is left after the page's
 * own markup. All of Lagos for two days (588 sample showings, no booking links) measured 10.3 KB on
 * 11 Nov 2026 (D-45); live rows carry booking links and will weigh more.
 */
// 24 for 19 Nov (D-155), when five days filled tomorrow for every Lagos sinima (21.9 KB); back to
// 20 once page files stopped storing each showing's usual id (D-156). 24 again from 24 Nov (D-193):
// at night Lagos's file holds every showing left in five days (21.3 KB) and Vercel refused to build.
export const DATA_FILE_LIMIT_KB = 24;
/**
 * Over the limit, a file is still written, with a warning, and the refresh job fails after its commit
 * (scripts/check-live.ts), which emails the repo owner. Refusing the write instead stopped every
 * refresh and build until code changed (24 Nov, D-193), so the site served older and older times; an
 * opening day like Avengers: Doomsday's is when a city file is likeliest to grow. Only a file this
 * far over is refused, as more likely broken than busy.
 */
export const DATA_FILE_CEILING_KB = 36;

type FixtureEntry = {
  file: string; sourceId: string; page: string; cinemaId?: string; savedAt: string; sample: boolean;
  /** A coming film's opening day read ahead (D-194): its rows move onto their film's sample first date. */
  opening?: boolean;
  /** Cinemas whose rows on this page the sample leaves out, with the reason in the entry's `why` (D-131). */
  leaveOut?: string[];
};

const DAY_MS = 86_400_000;

/**
 * How long a live run may spend starting reads. Files are written only after the last read, so a run
 * the job's time limit kills commits nothing; sources not started by then keep their last good data
 * instead. Reads took 13 to 17 minutes from 4 to 13 Dec 2026, and the job allows 40
 * (.github/workflows/refresh-showtimes.yml).
 */
export const READ_BUDGET_MS = 20 * 60_000;

/** Our bot's name and contact page, on every request (D-77). */
const USER_AGENT = "SinimaBot/0.1 (+https://github.com/ChimeXXD/sinima)";

function parseFixture(entry: FixtureEntry, html: string): ParsedPage {
  if (entry.page === "lagocine-day") return parseLagocineDay(html);
  // The films featured on the day the page was saved (D-131).
  if (entry.page === "filmhouse-home") return parseFilmhouseHome(html, { now: entry.savedAt });
  if (entry.page === "lagocine-cinema" && entry.cinemaId) return parseLagocineCinema(html, entry.cinemaId);
  // Veezi's dates carry no year: the page was read on the Lagos day it was saved (Abuja's clock too).
  if (entry.page === "veezi-sessions" && entry.cinemaId) {
    const { year, month, day } = toLagos(entry.savedAt);
    return parseVeeziSessions(html, { cinemaId: entry.cinemaId, readOn: { year, month, day } });
  }
  throw new Error(`No sample-data parser for the fixture ${entry.file} (page "${entry.page}")`);
}

/** Sample data from the saved fixtures, as the files to write (path under the repo root -> file). */
export function refreshFromFixtures(options: { now: string; root: string }): { files: Map<string, ShowtimesFile>; log: string[] } {
  const { now, root } = options;
  const sampled = readJson<{ fixtures: FixtureEntry[] }>(join(root, "tests/fixtures/index.json")).fixtures.filter((entry) => entry.sample);
  const entries = sampled.filter((entry) => !entry.opening);
  const registry = readSources(root);

  // One batch per source: its pages were saved in one sitting, and a cinema's tomorrow may be on
  // a different page from its today.
  const batches: Batch[] = [];
  for (const sourceId of new Set(entries.map((entry) => entry.sourceId))) {
    const pages = entries.filter((entry) => entry.sourceId === sourceId);
    const parsed = pages.map((entry) => {
      const page = parseFixture(entry, readFileSync(join(root, "tests/fixtures", entry.file), "utf8"));
      const leaveOut = new Set(entry.leaveOut ?? []);
      return { ...page, showings: page.showings.filter((row) => !leaveOut.has(row.cinemaId)) };
    });
    const savedAt = pages.map((entry) => entry.savedAt).sort().at(-1) as string;
    // Featured films (D-131) move from the day the page was saved onto today, as showings do (D-20).
    const list = parsed.find((page) => page.featured)?.featured;
    const featuredFor = registry.find((source) => source.id === sourceId)?.featuredFor ?? [];
    // Coming films (D-151) keep their distance from the day the page was saved.
    const coming = parsed.flatMap((page) => page.coming ?? []).map((film) => ({ ...film, firstDay: sampleDay(film.firstDay, lagosDayKey(savedAt), now) }));
    batches.push({
      sourceId,
      fetchedAt: savedAt,
      builtAt: parsed.map((page) => page.builtAt).find((stamp) => stamp !== null) ?? null,
      through: sourceId === "lagocine",
      showings: toSampleDays(parsed.flatMap((page) => page.showings), lagosDayKey(savedAt), now),
      ...(list && featuredFor.length > 0 ? { featured: { cinemaIds: featuredFor, day: lagosDayKey(now), titles: list.films.map((film) => film.title) } } : {}),
      ...(coming.length > 0 && featuredFor.length > 0 ? { coming: { cinemaIds: featuredFor, films: coming } } : {}),
    });
  }
  // Opening days read ahead (D-194): each row onto its film's sample first date, at its own clock time.
  const firstDays = new Map(batches.flatMap((batch) => batch.coming?.films ?? []).flatMap((film) => (film.firstDay ? [[filmIdFromTitle(comingTitle(film.title)), film.firstDay] as const] : [])));
  for (const entry of sampled.filter((page) => page.opening)) {
    const batch = batches.find((candidate) => candidate.sourceId === entry.sourceId);
    if (!batch) continue;
    for (const row of parseFixture(entry, readFileSync(join(root, "tests/fixtures", entry.file), "utf8")).showings) {
      const day = firstDays.get(filmIdFromTitle(comingTitle(row.filmTitle)));
      if (!day) continue;
      const { hour, minute } = toLagos(row.startsAt);
      // A show after midnight belongs to the evening before (SPEC §3): it moves with that evening.
      const on = toLagos(utcString(utcMs(lagosNoon(day)) + (hour < EVENING_ENDS_HOUR ? DAY_MS : 0)));
      const start = lagosLocalToUtc({ year: on.year, month: on.month, day: on.day, hour, minute });
      batch.showings.push({ ...row, startsAt: start, bookingUrl: null });
    }
  }
  return assemble({ now, root, batches, method: "fixture", paths: SAMPLE_PATHS });
}

const UTC_SECONDS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const gzipKb = (text: string) => gzipSync(text, { level: 9 }).length / 1024;
/**
 * The files pages are built from, each held to the budget (D-126): each city's (lagos.json,
 * abuja.json) and each area's. Not all.json: it holds both cities and is read only at build time
 * (About's counts and the search index, which is its own file); no page loads it, and no browser
 * code fetches it. Not showtimes.json: the whole set, kept readable for diffs.
 */
export const pageLoads = (path: string) => !path.endsWith("showtimes.json") && !path.endsWith("/all.json");
/** Each file's gzipped size as written, in KB. */
const sizes = (files: Map<string, ShowtimesFile>) => new Map([...files].map(([path, file]) => [path, gzipKb(serialise(path, file))]));
const overIn = (sized: Map<string, number>, limit = DATA_FILE_LIMIT_KB) => [...sized].filter(([path, size]) => pageLoads(path) && size > limit).map(([path]) => path);
/** The page files over the budget, by path. */
export const overBudget = (files: Map<string, ShowtimesFile>, limit = DATA_FILE_LIMIT_KB) => overIn(sizes(files), limit);
/**
 * A later day's file (D-147), the one page file a browser fetches: it keeps its ids, so a tab still
 * running the code from before D-156 (or an installed app's cached copy) can read it.
 */
const fetchedByBrowser = (path: string) => /\/\d{4}-\d{2}-\d{2}\.json$/.test(path);
/**
 * Compact for files in public/ and data/live/; showtimes.json pretty, for diffs. The city and area
 * files, read only at build time, leave out each showing's usual id (D-156); load.ts puts it back.
 */
const serialise = (path: string, file: ShowtimesFile) =>
  path.endsWith("showtimes.json") ? `${JSON.stringify(file, null, 2)}\n` : JSON.stringify(pageLoads(path) && !fetchedByBrowser(path) ? withoutShowingIds(file) : file);

const DAY_FILE = /^\d{4}-\d{2}-\d{2}\.json$/;

/**
 * Writes each file under `root`, skipping one whose content is the same apart from generatedAt.
 * Then removes the later-day files (D-147) beside each city file written this run that are no
 * longer among the days ahead, so the folder holds only the days a page can ask for.
 */
export function writeFiles(files: Map<string, ShowtimesFile>, root: string): { written: string[]; unchanged: number; removed: string[] } {
  const written: string[] = [];
  const removed: string[] = [];
  for (const [path, file] of files) {
    const target = join(root, path);
    if (existsSync(target)) {
      let same = false;
      try {
        // The text it would be written as, with the stamp already on disk: a file in an older
        // shape (a page file still carrying every id, before D-156) is rewritten, not kept.
        const onDisk = readFileSync(target, "utf8");
        same = onDisk === serialise(path, { ...file, generatedAt: (JSON.parse(onDisk) as ShowtimesFile).generatedAt });
      } catch {
        // An unreadable file on disk is simply replaced.
      }
      if (same) continue;
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, serialise(path, file));
    written.push(path);
  }
  for (const path of files.keys()) {
    if (!CITIES.some((city) => path.endsWith(`/${city}.json`))) continue;
    const folder = path.slice(0, -".json".length);
    if (!existsSync(join(root, folder))) continue;
    for (const name of readdirSync(join(root, folder))) {
      if (!DAY_FILE.test(name) || files.has(`${folder}/${name}`)) continue;
      unlinkSync(join(root, folder, name));
      removed.push(`${folder}/${name}`);
    }
  }
  return { written, unchanged: files.size - written.length, removed };
}

/**
 * Checks each file a page loads against the budget, then writes them all; returns the exit code. A file
 * over the budget is written with a warning; only one over the ceiling stops the write.
 */
export function writeChecked(files: Map<string, ShowtimesFile>, log: string[], root: string, what: string, limits = { budget: DATA_FILE_LIMIT_KB, ceiling: DATA_FILE_CEILING_KB }): number {
  for (const line of log) {
    console.log(`refresh: ${line}`);
    // A source that failed keeps its old rows and the run still succeeds (D-119), so on GitHub it
    // is raised as a warning on the run, where it shows instead of passing unseen.
    if (process.env.GITHUB_ACTIONS === "true" && line.includes(": could not be read (")) console.log(`::warning title=A source could not be read::${line}`);
    // One film under two ids lists it twice, each with part of its times: raised so an alias gets added.
    if (process.env.GITHUB_ACTIONS === "true" && line.endsWith(SAME_FILM_HINT)) console.log(`::warning title=Possibly the same film twice::${line}`);
  }
  const sized = sizes(files);
  const over = new Set(overIn(sized, limits.budget));
  const refused = new Set(overIn(sized, limits.ceiling));
  for (const [path, file] of files) {
    const size = sized.get(path) as number;
    const note = refused.has(path) ? ` (over the ${limits.ceiling} KB ceiling)` : over.has(path) ? ` (over the ${limits.budget} KB limit)` : pageLoads(path) ? "" : " (not loaded by a page, so not held to the budget)";
    console.log(`refresh: ${path}: ${file.showings.length} showings, ${file.films.length} films, ${size.toFixed(1)} KB gzipped${note}`);
  }
  if (refused.size > 0) {
    console.error(`refresh: a data file is over the ${limits.ceiling} KB ceiling, far past the budget (D-21), which looks like a fault. Nothing was written.`);
    return 1;
  }
  for (const path of over) {
    const line = `${path} is ${(sized.get(path) as number).toFixed(1)} KB gzipped, over the ${limits.budget} KB budget (D-21). Written anyway so the times stay fresh; its pages weigh more until it shrinks.`;
    console.warn(`refresh: ${line}`);
    if (process.env.GITHUB_ACTIONS === "true") console.log(`::warning title=A data file is over the budget::${line}`);
  }
  const { written, unchanged, removed } = writeFiles(files, root);
  console.log(`refresh: ${what}. Wrote ${written.length} files, ${unchanged} unchanged, ${removed.length} past days removed.`);
  return 0;
}

/** Runs the command line; returns the exit code (a promise for --live, which reads the web). */
export function main(argv: string[]): number | Promise<number> {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  if (argv.includes("--live")) {
    const now = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    // One set of rules for both readers, so the 5 s gap to a host holds whichever one asks. A site whose
    // owner said yes in writing is read past a robots.txt that turns every bot away (Lagocine, D-198).
    const rules = politeRules({ userAgent: process.env.FETCH_USER_AGENT || USER_AGENT, minGapMs: 5000, permitted: permittedSites(readSources(root)) });
    // The browser starts only if a reader needs it, and is always closed (memory is tight).
    const renderText = politeBrowser({ rules });
    return refreshLive({ now, root, fetchText: politeFetcher({ rules }), renderText, deadline: Date.now() + READ_BUDGET_MS })
      .then(
        ({ files, log }) => writeChecked(files, log, root, `live data read at ${now}`),
        (error: unknown) => {
          console.error(`refresh --live: ${error instanceof Error ? error.message : String(error)} Nothing was written; the last good data stays.`);
          return 1;
        },
      )
      // A browser that won't close must not fail a run whose data is already written.
      .finally(() => renderText.close().catch((error: unknown) => console.error(`refresh --live: the browser did not close cleanly (${error instanceof Error ? error.message : String(error)}).`)));
  }
  if (!argv.includes("--fixtures") && !argv.includes("--build")) {
    console.error("refresh: say --fixtures (sample data), --live (read the cleared sources) or --build (live data if it is there, else sample). Nothing was read or written.");
    return 1;
  }
  const nowFlag = argv.indexOf("--now");
  const now = nowFlag >= 0 ? (argv[nowFlag + 1] ?? "") : new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  if (!UTC_SECONDS.test(now) || Number.isNaN(Date.parse(now))) {
    console.error(`refresh: --now needs a UTC time like 2026-11-20T18:00:00Z, got "${now}". Nothing was read or written.`);
    return 1;
  }
  const live = argv.includes("--build") ? liveBuildFiles(root, now) : null;
  if (live) return writeChecked(live, [], root, `the live data in ${LIVE_DIR}/, read at ${live.get(SAMPLE_PATHS.main)?.generatedAt}`);
  const { files, log } = refreshFromFixtures({ now, root });
  return writeChecked(files, log, root, `sample data for ${lagosDayKey(now)} and the next four days (Lagos)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(await main(process.argv.slice(2)));
