"use client";

import { Link, useCityPath, useCityRouter as useRouter } from "@/components/ui/CityLink";
import { useRef, useState } from "react";
import { Button, IconButton } from "@/components/ui/Actions";
import { AppFrame, BarBack, BarTitle } from "@/components/ui/AppFrame";
import { DayLoad, DaySentence } from "@/components/ui/DayParts";
import { DayRow, dayTiles } from "@/components/ui/DayRow";
import { Icon } from "@/components/ui/Icon";
import { PageNotice } from "@/components/ui/Notices";
import { TicketFaceSticker } from "@/components/ui/Stickers";
import { useDayPicker } from "@/components/ui/useDayPicker";
import { useSwapIn } from "@/components/ui/useSwapIn";
import { CITY_NAMES, type City } from "@/lib/city";
import { cityWords } from "@/lib/wording/city";
import { shareLink, useHash, useQuery, useSavedArea } from "@/lib/browser";
import { areaGroups, cinemasOn, startedEarlier } from "@/lib/data/filmPage";
import { formatLabel } from "@/lib/data/format";
import type { Area } from "@/lib/data/load";
import { dayDates } from "@/lib/data/programme";
import { pageBanner, type ListData } from "@/lib/data/select";
import { eveningDayKey } from "@/lib/time/lagos";
import { useNow } from "@/lib/time/useNow";
import { dayWords } from "@/lib/wording/day";
import { earlierLine, filmFacts, heroNote, noTimes, shareText, timesSubtitle, trailerLink } from "@/lib/wording/filmPage";
import type { ComingPage } from "@/lib/data/comingPage";
import { AreaList } from "./CinemaCard";
import { FilmHero } from "./FilmHero";
import { OpeningTimes } from "./OpeningTimes";
import { showingHash, useLazySheet } from "./useLazySheet";
import s from "./film.module.css";

// Film (Figma 185:3558): the poster sticker and Stay or Go, then every cinema showing it in the
// city on the day picked, by area: your area first, then the areas next to it. A time opens the
// showing sheet; a link ending #s=<cinema>@<start> opens one directly.

/** `coming`: a coming film's page (D-151): the leaf, "Opens …" and, in place of the times, why they aren't up and a calendar button. */
export function FilmScreen({ data, areas, city, bg, coming, timesOn = [] }: { data: ListData; areas: Area[]; city: City; bg: { light: string; dark: string }; coming?: ComingPage; /** The evenings this film has times in the city, in order (D-207). */ timesOn?: readonly string[] }) {
  const cityName = CITY_NAMES[city];
  const words = cityWords(city);
  const cityHref = useCityPath();
  const clock = useNow();
  const live = clock !== null;
  const now = clock ?? data.at;
  const router = useRouter();
  const film = data.films[0]!;
  // A shared link names its showing after the #; it opens once, until it is closed. A new link opens again.
  const hash = useHash();
  // Opened from Films on a later day, the page opens on that day (`?day=2026-11-21`, D-147); a
  // shared showing opens on its own day, so one on a later day is there to be found.
  const asked = useQuery("day");
  const sharedAt = /^#s=.+@(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)$/.exec(hash)?.[1];
  // Opened with neither, it opens on the first day the film has times (D-207): a film opening on
  // Thursday opens on Thursday, not on an empty today. A day past the five shown falls back to today.
  const first = timesOn.find((key) => key >= eveningDayKey(now)) ?? null;
  const days = useDayPicker(data, city, now, live, { filmId: film.id }, sharedAt ? eveningDayKey(sharedAt) : (asked ?? first));
  const { day, current } = days;
  const view = days.view ?? { ...data, rows: [] };
  const swap = useSwapIn(day, days.status === "ready");
  const [typed, setTyped] = useState("");
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const areaName = (slug: string) => areas.find((area) => area.slug === slug)?.name ?? slug;
  const near = (slug: string) => areas.find((area) => area.slug === slug)?.neighbours ?? [];
  const saved = useSavedArea();
  const home = areas.find((area) => area.slug === saved) ?? null;

  // The picked day's rows first: a later day's showing is only in its own file (D-147).
  const opening = coming?.opening?.data;
  // A shared opening-day showing (D-194) opens from the opening day's rows.
  const linked = hash.startsWith("#s=") ? (view.rows.find((row) => showingHash(view, row) === hash) ?? data.rows.find((row) => showingHash(data, row) === hash) ?? (opening && opening.rows.find((row) => showingHash(opening, row) === hash)) ?? null) : null;
  // A coming film on sale (D-194): its opening day's times open the sheet.
  const sheet = useLazySheet(opening ?? view, linked);

  const dates = dayDates(data.rows, now);
  const on = dayWords(day, current.date, live).on;
  const today = cinemasOn(data.rows, 0, now);
  const formats = [...new Set(data.rows.map((r) => formatLabel(r.format)).filter((label): label is string => label !== null))];
  // On a later day the line counts that day's sinimas, so it agrees with the tile picked.
  const picked = day > 0 && days.status === "ready" ? cinemasOn(view.rows, day, now) : null;
  const where = picked && picked.cinemas > 0 ? { cinemas: picked.cinemas, city: cityName, on } : today.cinemas > 0 ? { cinemas: today.cinemas, city: cityName, on: dayWords(0, dates[0], live).on } : { cinemas: cinemasOn(data.rows, 1, now).cinemas, city: cityName, on: dayWords(1, dates[1], live).on };
  const facts = filmFacts(film, formats, where);
  const trailer = film.trailer ? trailerLink(film.title, film.trailer) : null;
  const groups = areaGroups(view.rows, day, now, live, (cinema) => view.cinemas[cinema]!.area, home, days.anchor);
  const earlier = live && day === 0 ? earlierLine(startedEarlier(data.rows, now).map(({ cinema, at }) => ({ name: data.cinemas[cinema]!.name, at })), cinemasOn(data.rows, 1, now)) : null;
  const banner = pageBanner(data, clock);
  const stay = film.stay.verdict === "stay" || film.stay.verdict === "probably-stay";

  async function shareFilm() {
    const done = await shareLink({ title: film.title, text: shareText({ film: film.title, city: cityName }), url: `${window.location.origin}${cityHref(`/film/${film.id}`)}` });
    if (done === "copied") {
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2000);
    }
  }

  const bar = (
    <>
      <BarBack href="/" label={words.allFilms} testId="film.back" />
      <BarTitle>Film</BarTitle>
      <IconButton icon={copied ? "check" : "share-up"} label={copied ? "Link copied" : `Share ${film.title}`} onClick={() => void shareFilm()} testId="film.share" />
    </>
  );

  return (
    <AppFrame active="films" search={{ value: typed, onChange: setTyped, onSubmit: () => router.push(`/?q=${encodeURIComponent(typed.trim())}`) }} bg={bg} bar={bar}>
      <div className={s.layout}>
        <div className={s.filmColumn}>
          <Link href="/" className={s.crumb}>
            <Icon name="chevron-left" size={18} />
            {words.allFilms}
          </Link>
          <FilmHero film={film} note={heroNote(film.stay.verdict, formats)} leaf={coming?.leaf} />
          <div className={s.details}>
            <h1 className={s.title} data-testid="film.title">
              {film.title}
            </h1>
            {coming && (
              <p className={s.comingChip} data-testid="coming.chip">
                <CalendarIcon />
                {coming.chip}
              </p>
            )}
            <p className={s.facts} data-testid="film.facts">
              {facts.map((fact, i) => (
                <span key={i}>
                  {i > 0 && <span className={s.dot} aria-hidden="true">·</span>}
                  {fact}
                </span>
              ))}
            </p>
            <p className={s.stay} data-verdict={stay ? "stay" : "quiet"}>
              <TicketFaceSticker height={26} className={s.stayTicket} />
              <span data-testid="credits.chip">{film.stay.chip}</span>
            </p>
            <p className={s.stayDetail} data-testid="credits.detail">
              {film.stay.detail}
            </p>
            {trailer && (
              // The trailer on YouTube (D-117), in a new tab like every link off the site.
              <Button kind="secondary" icon="external-link" href={trailer.href} testId="film.trailer">
                {trailer.text}
                <span className={s.hidden}>{trailer.more}</span>
              </Button>
            )}
          </div>
        </div>

        {coming?.opening ? (
          <OpeningTimes opening={coming.opening} title={words.times} notice={<PageNotice banner={pageBanner(coming.opening.data, clock)} now={clock} />} calendar={coming.calendar} home={home} areaName={areaName} onOpen={sheet.openRow} />
        ) : coming ? (
          // Times aren't up yet: the words and the calendar button stand in for them.
          <section className={s.showings} aria-labelledby="film.times">
            <div className={s.heading}>
              <h2 id="film.times">{words.times}</h2>
            </div>
            <PageNotice banner={banner} now={clock} />
            <div className={s.comingTimes}>
              <p className={s.comingNote} data-testid="coming.note">
                {coming.note}
              </p>
              {coming.calendar && (
                <Button kind="secondary" icon="calendar-plus" href={coming.calendar.href} testId="coming.calendar">
                  {coming.calendar.label}
                </Button>
              )}
            </div>
          </section>
        ) : (
          <section className={s.showings} aria-labelledby="film.times">
            <div className={s.heading}>
              <div>
                <h2 id="film.times">{words.times}</h2>
                <p>{timesSubtitle(current.date, home !== null)}</p>
              </div>
              <DayRow
                tiles={dayTiles(days.shown, live)}
                value={day}
                onChange={(next, how) => {
                  if (next === day) return;
                  swap(next > day ? 1 : -1, how);
                  days.pick(next);
                }}
                onPress={days.press}
                testId="film.day"
              />
            </div>
            <DaySentence text={days.sentence} keep={days.keep} testId="film.listed" />
            <PageNotice banner={banner} now={clock} />
            {days.load && <DayLoad {...days.load} />}
            {!days.load && groups.length === 0 && (
              <p className={s.none} data-testid="film.none" data-swap>
                {noTimes(film.title, on, live && day === 0 && today.showings > 0)}
              </p>
            )}
            <AreaList groups={groups} data={view} now={day === 0 ? clock : null} onOpen={sheet.openRow} homeName={home?.name ?? ""} areaName={areaName} swap />
            {earlier && (
              <p className={s.earlier} data-testid="film.earlier" data-swap>
                {earlier}
              </p>
            )}
          </section>
        )}
      </div>

      {sheet.Sheet && <sheet.Sheet data={sheet.sheetData} row={sheet.row} open={sheet.open} now={clock} areaName={areaName} near={near} city={cityName} onPick={sheet.openRow} onClose={sheet.close} />}
    </AppFrame>
  );
}

/** The chip's calendar (the icon set's calendar-plus without its plus): only a coming film's page draws it. */
const CalendarIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 2V6M16 2V6M3 10H21M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" />
  </svg>
);
