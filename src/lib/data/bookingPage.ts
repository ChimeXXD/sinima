// A booking link as we may give it (rule 5, D-194): never into a cinema's checkout or seat plan.
// Lagocine links Filmhouse showings straight into Filmhouse's checkout ("…/<cinema>/select-tickets?
// showtime=…"), which Filmhouse's robots.txt disallows. Such a link is cut back to the film's public
// showtimes page for that day, or dropped when no such page can be made from it. Applied to every row
// by the validator, so links in older files and kept reads are cut too. Relative import-free so the
// refresh scripts can run it under plain Node.

const CHECKOUT = /\/(?:select-tickets|seat-plan|select-guest|select-movie)(?:\/|$)/;
// The checkout path names the cinema after the day (".../2026-12-18/surulere/select-tickets").
const SHOWTIMES = /^\/movies\/([^/]+)\/showtimes\/(\d{4}-\d{2}-\d{2})(?:\/([a-z0-9-]+))?(?:\/|$)/;

/** Each Filmhouse's `?location=` on filmhouseng.com, as its checkout paths and the hand check name it (D-200, D-201). */
export const FILMHOUSE_LOCATIONS: Readonly<Record<string, string>> = {
  "filmhouse-lekki-imax": "lekki",
  "filmhouse-surulere": "surulere",
  "filmhouse-circle-mall": "circlemall",
  "filmhouse-ikota": "ikota",
  "filmhouse-palms-lekki": "palmslekki",
  "filmhouse-oniru": "oniru",
  "filmhouse-landmark": "landmark",
};

/**
 * The link as given, cut back to the film's showtimes page when it leads into Filmhouse's checkout; null if it can't be.
 * The page keeps the cinema as `?location=`: without it Filmhouse says "Please select a location to view available
 * showtimes" and lists none (seen 10 Dec 2026). A showtimes page already cut without one (rows kept from an older
 * read, D-119) takes the location of `cinemaId`, when given.
 */
export function publicBookingPage(url: string | null, cinemaId?: string): string | null {
  if (url === null || !URL.canParse(url)) return url;
  const parsed = new URL(url);
  const host = parsed.hostname.replace(/^www\./, "");
  if (host !== "filmhouseng.com") return url;
  if (!CHECKOUT.test(parsed.pathname)) {
    const known = cinemaId !== undefined && Object.hasOwn(FILMHOUSE_LOCATIONS, cinemaId) ? FILMHOUSE_LOCATIONS[cinemaId] : undefined;
    const bare = SHOWTIMES.exec(parsed.pathname);
    return known && bare && !bare[3] && parsed.search === "" ? `https://www.filmhouseng.com/movies/${bare[1]}/showtimes/${bare[2]}?location=${known}` : url;
  }
  const page = SHOWTIMES.exec(parsed.pathname);
  if (!page) return null;
  const location = page[3] && !CHECKOUT.test(`/${page[3]}`) ? `?location=${page[3]}` : "";
  return `https://www.filmhouseng.com/movies/${page[1]}/showtimes/${page[2]}${location}`;
}
