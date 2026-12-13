// The alarm for a source that keeps failing. A source that can't be read keeps its last good data and
// the run still succeeds (D-119), so a site that changed could go unseen for days: Filmhouse's home
// page failed on every run from 10 Dec 2026 and nothing turned red. The refresh job runs this after its
// commit, so the data still lands; a failed run is what emails the repo owner.
//
//   node scripts/check-sources.ts            checks data/live/showtimes.json against now
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ShowtimesFile } from "../src/lib/data/types.ts";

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

export function main(root: string, now: string): number {
  const path = join(root, "data/live/showtimes.json");
  if (!existsSync(path)) {
    console.log("check-sources: no live data yet, nothing to check.");
    return 0;
  }
  const failing = longFailing(JSON.parse(readFileSync(path, "utf8")) as ShowtimesFile, now);
  if (failing.length === 0) {
    console.log(`check-sources: no source has been failing for more than ${FAILING_ALARM_HOURS} hours.`);
    return 0;
  }
  for (const { id, lastOkAt } of failing) {
    const line = `${id} has failed on every run since ${lastOkAt ?? "it was added"}; its pages show its last good data. The refresh log says why.`;
    console.error(`check-sources: ${line}`);
    if (process.env.GITHUB_ACTIONS === "true") console.log(`::error title=A source has been failing for over ${FAILING_ALARM_HOURS} hours::${line}`);
  }
  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(join(dirname(fileURLToPath(import.meta.url)), ".."), new Date().toISOString()));
}
