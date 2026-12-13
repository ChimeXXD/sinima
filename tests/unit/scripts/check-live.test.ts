import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FAILING_ALARM_HOURS, heavyFiles, longFailing } from "../../../scripts/check-live.ts";
import type { Source } from "@/lib/data/types";

// The alarm for a source that keeps failing: Filmhouse's home page failed on every run from 10 Dec
// 2026 with only a warning, so nobody saw it for three days.
const source = (id: string, health: Source["health"], lastOkAt: string | null): Source => ({
  id, name: id, url: "https://example.com/", method: "public-page", status: "cleared", fetchedAt: lastOkAt, lastOkAt, health,
});
const NOW = "2026-12-13T11:31:00Z";

describe("longFailing", () => {
  it("names a source failing for more than a day, and none that is fine or failed only recently", () => {
    const sources = [
      source("filmhouse-home", "failing", "2026-12-10T05:17:43Z"),
      source("lagocine", "ok", NOW),
      source("genesis", "failing", "2026-12-13T05:17:00Z"),
    ];
    expect(longFailing({ sources }, NOW)).toEqual([{ id: "filmhouse-home", lastOkAt: "2026-12-10T05:17:43Z" }]);
  });

  it("starts at exactly the limit, and counts a source never read without a problem", () => {
    const at = new Date(Date.parse(NOW) - FAILING_ALARM_HOURS * 3_600_000).toISOString();
    expect(longFailing({ sources: [source("a", "failing", at)] }, NOW)).toEqual([]);
    expect(longFailing({ sources: [source("a", "failing", "2026-12-12T11:30:59Z")] }, NOW)).toHaveLength(1);
    expect(longFailing({ sources: [source("b", "failing", null)] }, NOW)).toEqual([{ id: "b", lastOkAt: null }]);
  });

  it("would have raised the alarm on the live data committed on 13 Dec 2026", () => {
    expect(longFailing({ sources: [source("filmhouse-home", "failing", "2026-12-10T05:17:43Z")] }, "2026-12-11T06:00:00Z").map((s) => s.id)).toEqual(["filmhouse-home"]);
  });
});

describe("heavyFiles", () => {
  it("names a page file in data/live over the budget, and never all.json or showtimes.json", () => {
    const root = mkdtempSync(join(tmpdir(), "sinima-heavy-"));
    mkdirSync(join(root, "data/live/area"), { recursive: true });
    // Random text barely compresses, so about 2 KB of it stays about 2 KB gzipped.
    const noise = (kb: number) => JSON.stringify({ x: Array.from({ length: kb * 1024 }, () => String.fromCharCode(33 + Math.floor(Math.random() * 90))).join("") });
    writeFileSync(join(root, "data/live/lagos.json"), noise(2));
    writeFileSync(join(root, "data/live/area/lekki.json"), "{}");
    writeFileSync(join(root, "data/live/all.json"), noise(2));
    writeFileSync(join(root, "data/live/showtimes.json"), noise(2));
    expect(heavyFiles(root, "data/live", 1).map((file) => file.path)).toEqual(["data/live/lagos.json"]);
    expect(heavyFiles(root, "data/live", 4)).toEqual([]);
  });
});
