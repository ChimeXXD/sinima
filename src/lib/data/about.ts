// About › Where the times come from (Figma 208:9122): the sources in data/sources.json that cover
// at least one cinema, most cinemas first, with their real status. A source is in use once the
// site's times come from it for real (not a saved sample); it was asked if a request for
// permission has no answer yet. Sources marked do-not-use are left out.

export type SourceStatus = { kind: "used" } | { kind: "asked"; on: string } | { kind: "unused" };
export type SourceRow = { id: string; name: string; /** The source's own site, credited with a link (D-132). */ url: string | null; cinemas: number; status: SourceStatus };

type RegistrySource = { id: string; name: string; homepage?: string | null; status: string; cinemaIds?: string[]; permission?: { askedAt?: string | null; repliedAt?: string | null } };

/** Ticketing hosts many chains share (Silverbird and Filmworld both sell through Veezi): never one row. */
const SHARED_HOSTS = new Set(["ticketing.eu.veezi.com"]);
/** A site's host without "www.", so one site's sources share a row. */
function siteOf(url: string | null | undefined): string | null {
  const host = url && URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : null;
  return host && !SHARED_HOSTS.has(host) ? host : null;
}

/**
 * `read`: the sources the built times name, with how they were read. `showings`, when given: the built
 * times, so a source in use counts the sinimas it really gives times for. Sources on one site
 * (Filmhouse's pages, its home page and its hand check) share one row, in use if any of them is,
 * named after the one giving the most times; a row's link is its site's (D-132).
 */
export function sourceRows(registry: RegistrySource[], read: { id: string; method: string }[], showings: { cinemaId: string; sourceId: string }[] = []): SourceRow[] {
  const used = new Set(read.filter((source) => source.method !== "fixture").map((source) => source.id));
  const fed = new Map<string, Set<string>>();
  const ownSite = new Set<string>();
  for (const { cinemaId, sourceId } of showings) {
    fed.set(sourceId, (fed.get(sourceId) ?? new Set()).add(cinemaId));
    if (!COMPILERS.has(sourceId)) ownSite.add(cinemaId);
  }
  // A listing site counts only the sinimas read through it alone, as the city lines do (D-122).
  for (const id of COMPILERS) if (fed.has(id)) fed.set(id, new Set([...fed.get(id)!].filter((cinema) => !ownSite.has(cinema))));
  const rows = new Map<string, { row: SourceRow; cinemas: Set<string>; lead: number }>();
  for (const source of registry) {
    if (source.status === "do-not-use" || (source.cinemaIds?.length ?? 0) === 0) continue;
    const key = siteOf(source.homepage) ?? source.id;
    const inUse = used.has(source.id);
    const asked = source.permission?.askedAt && !source.permission.repliedAt ? source.permission.askedAt : null;
    const status: SourceStatus = inUse ? { kind: "used" } : asked ? { kind: "asked", on: asked } : { kind: "unused" };
    const cinemas = inUse && fed.has(source.id) ? fed.get(source.id)! : new Set(source.cinemaIds);
    const lead = inUse ? (fed.get(source.id)?.size ?? 0) + 1 : 0;
    const row: SourceRow = { id: source.id, name: source.name, url: source.homepage ?? null, cinemas: cinemas.size, status };
    const had = rows.get(key);
    if (!had) {
      rows.set(key, { row, cinemas: new Set(cinemas), lead });
      continue;
    }
    // In use wins over not; within one site, the cinemas counted are those of the sources in use.
    const hadUsed = had.row.status.kind === "used";
    if (inUse && !hadUsed) had.cinemas = new Set(cinemas);
    else if (inUse === hadUsed) for (const cinema of cinemas) had.cinemas.add(cinema);
    if (lead > had.lead) {
      had.row = { ...row, url: had.row.url ?? row.url };
      had.lead = lead;
    }
    if (inUse) had.row.status = { kind: "used" };
  }
  return [...rows.values()].map(({ row, cinemas }) => ({ ...row, cinemas: cinemas.size })).sort((a, b) => b.cinemas - a.cinemas);
}

/** How a city's cinemas are read in the built times (D-122). */
export type CityReading = { own: number; through: number; none: number };
/**
 * Listings that compile other sites: their rows say which site they read (DATA §Freshness), and a
 * cinema read only through one is not read from its own site. The live run uses it too.
 */
export const COMPILERS = new Set(["lagocine"]);

/**
 * Each city's cinemas by how the built times read them: a cinema with a showing from its own source
 * is read from its own site, one whose showings all come through Lagocine is read through it, and
 * one with no showings has no times yet. Counted from the showings, so it is true of the site as built.
 */
export function cityReading<C extends string>(
  file: { cinemas: { id: string; area: string }[]; showings: { cinemaId: string; sourceId: string }[] },
  cityOf: (area: string) => C | undefined,
): Record<C, CityReading> {
  const sources = new Map<string, Set<string>>();
  for (const { cinemaId, sourceId } of file.showings) sources.set(cinemaId, (sources.get(cinemaId) ?? new Set()).add(sourceId));
  const out = {} as Record<C, CityReading>;
  for (const cinema of file.cinemas) {
    const city = cityOf(cinema.area);
    if (city === undefined) continue;
    const counts = (out[city] ??= { own: 0, through: 0, none: 0 });
    const read = [...(sources.get(cinema.id) ?? [])];
    if (read.length === 0) counts.none += 1;
    else if (read.some((id) => !COMPILERS.has(id))) counts.own += 1;
    else counts.through += 1;
  }
  return out;
}
