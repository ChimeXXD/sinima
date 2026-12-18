import type { Metadata } from "next";
import sources from "../../../data/sources.json";
import { AboutScreen } from "@/components/about/AboutScreen";
import { cityReading, sourceRows } from "@/lib/data/about";
import { cityOfArea, loadAll } from "@/lib/data/load";
import { pageMeta } from "@/lib/share/meta";
import { pageColours } from "@/lib/theme/pageColours";

export const metadata: Metadata = pageMeta("About · Sinima");

/** About: how it works, each source's real status, TMDB, and takedown (Figma About, build unit 11). */
export default function AboutPage() {
  const all = loadAll();
  return <AboutScreen sources={sourceRows(sources.sources, all.sources, all.showings)} reading={cityReading(all, cityOfArea)} bg={pageColours()} />;
}
