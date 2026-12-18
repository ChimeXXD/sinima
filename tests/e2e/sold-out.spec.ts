import { expect, test } from "./test";
import { dataFile, freeze, sampleTime, shownClock, today } from "./helpers";

// D-204 (Chime's pick C): a time the cinema's own page marks sold out wears a "Sold out" sticker,
// keeps its place and its tap, and its sheet says so and still opens the cinema's page. The sample
// data has no sold-out mark (fixtures are saved pages, rule 8), so, as showing.spec.ts does for live
// data, the page is rewritten on its way to the browser: live, bookable rows, one of them marked.
// Nothing in the built site changes.
async function asLiveWithSoldOut(page: import("@playwright/test").Page, path: string, readAt: Date, soldAt: string) {
  const stamp = readAt.toISOString().replace(".000Z", "Z");
  await page.route(`**${path}`, async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(/(fetchedAt\\?":\\?")[0-9T:Z-]+/g, `$1${stamp}`)
      .replace(/(method\\?":\\?")fixture/g, "$1public-page")
      .replace(/(sample\\?":)true/g, "$1false")
      .replace(/(book\\?":)null/g, '$1\\"https://ebonylifecinemas.com/movies/x\\"')
      // The row starting at `soldAt` (its quotes escaped or not) gains the cinema's mark.
      .replace(new RegExp(`(?<q>\\\\?")at\\k<q>:\\k<q>${soldAt}\\k<q>(?<rest>[^}]*?)fresh\\k<q>:(?<n>\\d+)`, "g"), "$<q>at$<q>:$<q>" + soldAt + "$<q>$<rest>fresh$<q>:$<n>,$<q>sold$<q>:true");
    await route.fulfill({ response, body });
  });
}

test("a sold-out time wears the sticker, keeps its tap, and its sheet says so and still opens the cinema's page", async ({ page, request }) => {
  const all = await dataFile(request, "lagos");
  const now = await sampleTime(request, "10:00");
  const rows = today(all, now).filter((s) => s.cinemaId === "ebonylife-vi");
  const [sold, open] = [rows[0]!, rows.find((r) => r.startsAt !== rows[0]!.startsAt)!];
  await asLiveWithSoldOut(page, "/lagos/cinema/ebonylife-vi", new Date(now.getTime() - 2 * 3_600_000), sold.startsAt);
  await freeze(page, now);
  await page.goto("/lagos/cinema/ebonylife-vi");

  const chip = page.getByTestId(`time.${sold.filmId}.${sold.startsAt}`);
  await expect(chip.getByTestId("sold-out")).toHaveText("Sold out");
  // "10:30 AM, sold out, starts in 30 minutes" (any space in the time: it may be a no-break one).
  await expect(chip).toHaveAttribute("aria-label", new RegExp(`^${shownClock(sold.startsAt).replace(/\s/g, "\\s")}, sold out, `));
  await expect(page.getByTestId(`time.${open.filmId}.${open.startsAt}`).getByTestId("sold-out")).toHaveCount(0);
  // The sticker sits on the chip's top-right corner, inside the page: no sideways scroll at phone width.
  const [chipBox, stickerBox] = [await chip.boundingBox(), await chip.getByTestId("sold-out").boundingBox()];
  expect(stickerBox!.y).toBeLessThan(chipBox!.y);
  expect(stickerBox!.x + stickerBox!.width).toBeLessThanOrEqual(chipBox!.x + chipBox!.width + 4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  await chip.click();
  const book = page.getByTestId("showing.sheet").getByTestId("showing.book");
  await expect(book).toContainText("Sold out at EbonyLife");
  await expect(book).toContainText("Tickets sometimes come back, so this opens their page.");
  await expect(book).toHaveAttribute("href", "https://ebonylifecinemas.com/movies/x");
  // No countdown to a sold-out time.
  await expect(page.getByTestId("showing.sheet").getByTestId("showing.keep")).toHaveCount(0);
});

test("a sold-out time read days ago still says sold out, not that the times are old", async ({ page, request }) => {
  const all = await dataFile(request, "lagos");
  const now = await sampleTime(request, "10:00");
  const rows = today(all, now).filter((s) => s.cinemaId === "ebonylife-vi");
  const sold = rows[0]!;
  await asLiveWithSoldOut(page, "/lagos/cinema/ebonylife-vi", new Date(now.getTime() - 3 * 24 * 3_600_000), sold.startsAt);
  await freeze(page, now);
  await page.goto("/lagos/cinema/ebonylife-vi");
  await page.getByTestId(`time.${sold.filmId}.${sold.startsAt}`).click();
  const book = page.getByTestId("showing.sheet").getByTestId("showing.book");
  await expect(book).toContainText("Sold out at EbonyLife");
  await expect(book).not.toContainText("These times are old");
});

test("on Starting soon a sold-out card says Sold out where Book goes", async ({ page, request }) => {
  const all = await dataFile(request, "lagos");
  const now = await sampleTime(request, "10:00");
  const sold = today(all, now).find((s) => Date.parse(s.startsAt) > now.getTime())!;
  await asLiveWithSoldOut(page, "/lagos/soon", new Date(now.getTime() - 2 * 3_600_000), sold.startsAt);
  await freeze(page, now);
  await page.goto("/lagos/soon");
  const pills = page.getByTestId("time-pill.sold");
  await expect(pills.first()).toHaveText("Sold out");
  // Every sold-out pill has no Book link beside it.
  for (const pill of await pills.all()) await expect(pill.locator("xpath=..").getByTestId("time-pill.book")).toHaveCount(0);
});
