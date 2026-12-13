// The alarms on the live data, for problems a refresh survives on purpose and so would otherwise pass
// unseen. A source that can't be read keeps its last good data and the run still succeeds (D-119):
// Filmhouse's home page failed on every run from 10 Dec 2026 and nothing turned red. A page file over
// the data budget is written anyway so times stay fresh (scripts/refresh.ts). The refresh job runs this
// after its commit, so the data still lands; a failed run is what emails the repo owner.
//
//   node scripts/check-live.ts            checks data/live/ against now
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import type { ShowtimesFile } from "../src/lib/data/types.ts";
import { DATA_FILE_LIMIT_KB, pageLoads } from "./refresh.ts";

/** A source failing for longer than this fails the run. Three runs a day, so about three in a row. */
export const FAILING_ALARM_HOURS = 24;

/** The sources marked failing whose last good read is older than the limit (or never happened), oldest first. */
export function longFailing(file: Pick<ShowtimesFile, "sources">, now: string, hours = FAILING_ALARM_HOURS): { id: string; lastOkAt: string | null }[] {
  const limit = Date.parse(now) - hours * 3_600_000;
  return file.sources
    .filter((source) => source.health === "failing" && (source.lastOkAt === null || Date.parse(source.lastOkAt) < limit))
    .map((source) => ({ id: source.id, lastOkAt: source.lastOkAt }))
    .sort((a, b) => (a.lastOkAt ?? "").localeCompare(b.lastOkAt ?? ""));
}

/** The page files under `dir` (as written there) over the data budget, with their gzipped size in KB. */
export function heavyFiles(root: string, dir = "data/live", limit = DATA_FILE_LIMIT_KB): { path: string; kb: number }[] {
  const found: { path: string; kb: number }[] = [];
  const walk = (folder: string) => {
    if (!existsSync(folder)) return;
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".json")) {
        const path = relative(root, full);
        const kb = gzipSync(readFileSync(full), { level: 9 }).length / 1024;
        if (pageLoads(path) && kb > limit) found.push({ path, kb });
      }
    }
  };
  walk(join(root, dir));
  return found;
}

export function main(root: string, now: string): number {
  const path = join(root, "data/live/showtimes.json");
  if (!existsSync(path)) {
    console.log("check-live: no live data yet, nothing to check.");
    return 0;
  }
  const alarms: { title: string; line: string }[] = [];
  for (const { id, lastOkAt } of longFailing(JSON.parse(readFileSync(path, "utf8")) as ShowtimesFile, now)) {
    alarms.push({ title: `A source has been failing for over ${FAILING_ALARM_HOURS} hours`, line: `${id} has failed on every run since ${lastOkAt ?? "it was added"}; its pages show its last good data. The refresh log says why.` });
  }
  for (const { path: heavy, kb } of heavyFiles(root)) {
    alarms.push({ title: "A data file is over the budget", line: `${heavy} is ${kb.toFixed(1)} KB gzipped, over the ${DATA_FILE_LIMIT_KB} KB budget (D-21). It was written so times stay fresh; trim it or raise the limit.` });
  }
  if (alarms.length === 0) {
    console.log(`check-live: no source has been failing for more than ${FAILING_ALARM_HOURS} hours, and every page file is within the budget.`);
    return 0;
  }
  for (const { title, line } of alarms) {
    console.error(`check-live: ${line}`);
    if (process.env.GITHUB_ACTIONS === "true") console.log(`::error title=${title}::${line}`);
  }
  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(join(dirname(fileURLToPath(import.meta.url)), ".."), new Date().toISOString()));
}
