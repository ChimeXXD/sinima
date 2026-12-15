import { CITIES, type City } from "@/lib/city";
import type { Film } from "@/lib/data/types";
import { inCity } from "@/lib/data/cities";
import { comingList, filmsWithShowings, openingList, type ComingFilm } from "@/lib/data/coming";
import { soldBy } from "@/lib/data/comingPage";
import { onSaleLine } from "@/lib/wording/coming";
import { cityOfArea, loadAll, loadCity, loadLater } from "@/lib/data/load";
import type { ShowtimesFile } from "@/lib/data/types";

// Build time: which films have a page in a city, shared by the film pages, their share cards and
// Films' Coming soon. Each asks, so a city's day files are read and parsed once per build worker.
const showingMemo: Partial<Record<City, Film[]>> = {};
const comingMemo: Partial<Record<City, ComingFilm[]>> = {};

/**
 * Every film showing in a city in the five days shown (D-142): one showing only on Saturday has its
 * page too. A film showing on several days is listed once per day.
 */
const showingIn = (city: City): Film[] => (showingMemo[city] ??= [loadCity(city), ...loadLater(city).map((later) => later.file)].flatMap(filmsWithShowings));

/** The city's Coming soon (D-151): films a sinima lists as coming that have no showing in its shown days (D-154). */
export const comingIn = (city: City): ComingFilm[] => (comingMemo[city] ??= comingList(loadCity(city), new Set(showingIn(city).map((film) => film.id))));

const presaleMemo: Partial<Record<City, ShowtimesFile>> = {};
/**
 * A city's showings already on sale before their film opens (D-194), as a file whose showings they
 * are: from "all", which only the build reads, so no page carries them but the film's own.
 */
export const presalesIn = (city: City): ShowtimesFile => (presaleMemo[city] ??= ((all) => inCity({ ...all, showings: all.presales ?? [] }, city, cityOfArea))(loadAll()));

/** Every film with a page in a city: those showing in its five days, then those only coming (D-151). */
export const filmsIn = (city: City): Film[] => [...showingIn(city), ...comingIn(city).map((entry) => entry.film)];

/** A film has a page in each city it is showing in or coming to (D-120): search and Films link to that city's. */
export const filmPageParams = (): { city: City; slug: string }[] => CITIES.flatMap((city) => [...new Set(filmsIn(city).map((film) => film.id))].map((slug) => ({ city, slug })));

/** The film behind a city's film page. */
export function filmIn(city: City, slug: string): Film {
  const film = filmsIn(city).find((candidate) => candidate.id === slug);
  if (!film) throw new Error(`No film "${slug}" in ${city}'s data`);
  return film;
}

/** Films' Coming soon on the home page (D-207): its films, by first date, and who sells each one on sale. */
export type HomeComing = { films: ComingFilm[]; sold: Map<string, string> };
const homeMemo: Partial<Record<City, HomeComing>> = {};

/**
 * Films' Coming soon (D-207, refining D-154 for this one section): the city's coming films, and with
 * them each film a sinima lists as coming whose first times in the city are on a later day (openingList).
 * Its page, search and calendar file stay as D-154 has them.
 */
export function homeComingIn(city: City): HomeComing {
  return (homeMemo[city] ??= (() => {
    const opening = openingList(loadCity(city), loadLater(city).map((day) => day.file));
    const order = (day: string | null) => day ?? "9999";
    const films = [...opening.map(({ film, firstDay, sinimas }) => ({ film, firstDay, sinimas })), ...comingIn(city)].sort((a, b) => order(a.firstDay).localeCompare(order(b.firstDay)) || a.film.title.localeCompare(b.film.title));
    const sold = soldBy(presalesIn(city), comingIn(city));
    for (const { film, sellers } of opening) sold.set(film.id, onSaleLine(sellers));
    return { films, sold };
  })());
}
