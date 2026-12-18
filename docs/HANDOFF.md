# Handoff: read this first when you pick the project back up

## Now: session of 18 Dec 2026 (afternoon, Lagos): link audit and its fixes (latest)

- Chime asked for every link to be checked, then "fix every single thing". What was done is in PROGRESS.md (18 Dec) and D-209.
- To show a new hand check or a data change at once without fetching, rebuild data/live from the hand checks (D-200 route, as on 10 Dec below); other sources keep their last read.
- Open: the page budget (229 KB) is passed by 1 to 2 KB on lagos.html, Cinemas and the Doomsday page; Chime decides whether to raise it. Ozone and Sky Book is generic. Three Genesis booking pages fail on Genesis's side.

## Earlier: session of 10 Dec 2026 (Lagos, midday to evening): every link, sold out, every cinema selling Doomsday and Dune

**Where we stopped, exactly:** all of it is live (Vercel success on `e5cc39d`; checked by curl on sinima.com.ng). Doomsday is on sale at 15 cinemas (7 Filmhouses, Nova Lagos, Ozone, Silverbird Ikeja, Viva Ikeja, Filmworld; Abuja: Nova Abuja, Silverbird Jabi and SEC), Dune at 13; 64 times wear the Sold out sticker. Nothing is running. The next scheduled refresh is 06:17 Lagos on 11 Dec; it reads the hand-checked files itself, so they stay.

**Next, in order:**
1. **The launch video** (Chime: "when we're done with this, we'll work on the video … polish it"); on hold since D-197. Ask what bothers Chime in the current draft, or review it against the script (D-189).
2. **Re-check by hand when Chime asks** (D-200, D-202, D-206): Filmhouse (`data/filmhouse-checked.json`, ~157 pages) and the Reach cinemas (`data/reach-checked.json`, ~51 pages: Nova, Ozone, Viva; Sky has no times yet). Doomsday sells fast: a time that sells out after a check still looks bookable. After a check, rebuild `data/live` without fetching (below) so it shows at once.
3. **Small leftovers:** a sold chip sits ~5 px low in rows that centre (area page, Starting soon's later rows, a sheet's next times); search, Your cinemas and film cards may name a sold-out time as "next"; `filmhouse-home` read as failing at 16:17 (look at its log); a Sky source when Sky starts selling (add `sky-checked`, as `viva-checked`); live page budget (Lagos pages ~230 KB of 229).

### What Chime asked, and what was done
1. **Filmhouse link said "Please select the location"; "make sure every link is actually working".** One real link per pattern opened in Chrome. Fixed (D-201, `dcf09d6`): Filmhouse keeps `?location=` (also repaired in the validator for older rows), Viva/Nova film-page links carry `?date=`, Magnificent links `book.php?s=<sid>`, THC says "Tickets at the sinima".
2. **"If it's sold out, show it."** Chime chose a hand check (D-202) and pick C, the sticker (D-204, pick page `mockup/sold-out/`). Countdown bug found on the way: "191 h 30 min" now "Starts in 8 days" (D-203).
3. **"Why only Filmhouse?"** Silverbird and Filmworld's Veezi pages were cut to the shown days, and coming entries named only Filmhouse, so Abuja had no Doomsday page (D-205, `6b9eca6`). Nova, Viva, Ozone sell only on each film's own page (their day pages stop a week out; Ozone refuses our bot).
4. **"Everything that can be read by hand, read it by hand."** Reach cinemas checked by hand (D-206, `9e88726`), new sources `nova-checked`, `ozone-checked`, `viva-checked`; `data/live` rebuilt from the 16:17 read plus the checks, no fetch (`e5cc39d`).

### How to show a hand check at once (no fetching)
Run a script that calls `refreshLive` with every reader except the hand-checked ones throwing (so each other source keeps its last good read), then puts each other source's `fetchedAt`, `lastOkAt` and `health` back from the previous `data/live/showtimes.json`, checks `overBudget`, and `writeFiles` (the 10 Dec one was `rebuild-checked.ts` in that session's scratchpad: rewrite it the same way). Compare the sources' health before and after; commit `data/live` alone as `chore(data)`.

### Watch out
- **Never run `npm run build` while an e2e run is going:** its prebuild writes live data into `public/data` and `out/`, and the e2e run then fails on the wrong data (10 Dec, featured spec).
- **Editing a built page's data without its HTML** (capture scripts) makes React re-render and drops the theme; real builds are fine.
- **Lagocine allows 3 runs a day**, and nothing in code enforces it: never dispatch an extra refresh.

## Earlier: sessions of 24 Nov (late afternoon) to 25 Nov 2026 (15:30, Lagos): Lagocine's robots.txt, presale days, Filmhouse checked by hand

**Where we stopped, exactly:** Filmhouse's later days are live. Dune and Doomsday show seven day tiles, Opens Fri 18 to Thu 24 Dec, and The Four shows 11–17 Dec, with every Lagos Filmhouse's times. This was checked by curl on sinima.com.ng after `70ff801` (Vercel success). The code is `35e1f9e` (D-200) and the data push is `70ff801`. Nothing is running. The next scheduled refresh is 16:17 Lagos; it reads `data/filmhouse-checked.json` itself, so it keeps the hand-checked times.

**Next, in order:**
1. **The sold-out look (O-25, D-200 d):** make mockups of how a "Closed" time could look (an HTML pick page, opened in Dia), Chime picks, then build it. Until then the 8 Closed times look bookable; their link opens Filmhouse's page, which says Closed. Viva, Nova, Ozone and Sky grey out sold-out times too (Reach's disabled buttons), so the same look can serve them once their readers keep the mark.
2. **Re-check Filmhouse by hand every day or two, only when Chime asks** (D-200 g). The 25 Nov check (dated 11:15Z) leads until the end of Thu 26 Nov in Lagos. From Fri 27 its times read "old" and can't be booked, and Lagocine's times take over wherever Lagocine read the cinema more recently (today only 18 Dec). How to do it is under "How a hand check is done" below.
3. **Chime: send the follow-up drafts** in Gmail (ekpenduchimezie1 account; Filmhouse, FilmOne, CINEsync; OUTREACH §4). A yes from Filmhouse or CINEsync is the way to a proper read; log any reply in OUTREACH and `data/sources.json`.
4. **Live page budget:** with live data, Lagos home (232.9 KB), Cinemas (231.2) and Starting soon (229.5) are over the 229 KB total. They were over before D-199 too. CI and the gate build on sample data, so nothing fails.
5. **Flaky e2e:** the consent banner spec measures the banner while it is still sliding in (3–4 px off). It blocked one commit; alone it passed 8 of 8. The fix is to wait for the entrance to finish before measuring.
6. Still open from 24 Nov: whether Viva's and Nova's tomorrow links are exact after D-196 (check the next run's `/book/` count); the launch video (D-197, on hold); save the launch-week analytics numbers within the month.

### What Chime asked, and what was done

1. **24 Nov, "Read the handoff file and let me know where we stopped"**, then "the web analytics showed up … For the launch video, let's hold on … do what you have not done". Web Analytics confirmed counting. Video on hold (D-197). Outreach follow-ups drafted (24 Nov afternoon section below).
2. **24 Nov, "why am I seeing just one day? … Filmhouse have up to five days or more … if a time is already sold out, we should be able to show it … why is it only Filmhouse … let us fix all these things".** Found (O-25): Lagocine had a day page for 18 Dec only and carries no sold-out mark. No other sinima sold dated Dune or Doomsday tickets yet. Also found: **Lagocine's robots.txt changed that day to block every bot.** Chime chose "Their email is our permission", so `polite.ts` reads past a whole-site block on every bot for a permitted origin (Lagocine only), never past a path rule or a group naming SinimaBot (**D-198**, CLAUDE.md rule 6 updated, `be25cad`).
3. **24 Nov, "Okay, so what's next?"**: tickets on sale for a coming film's first days, a tile per day; Lagocine reads each next day until a 404; Viva and Nova read opening dates ahead; the sticker counts only presales inside the window (**D-199**, `740e62e`). Live sources still listed one day, so it was checked on a throwaway build.
4. **25 Nov, "Read the export file and let me know where we stop and where we're at."** Summarised from the 24 Nov export.
5. **25 Nov, "users not being able to see the next day on Filmhouse, only one day, it doesn't make sense … Filmhouse is currently the most popular cinema now in Lagos … all the times of 18th of December are all sold out … you are the one that will do the manual stuff. So you go to each site, collect the time collect the link."** Offered a hand check, Chime typing times in, or waiting for Filmhouse. Chime picked **"I check by hand"** (**D-200**, `35e1f9e`):
   - Claude read about 140 of Filmhouse's public day pages in Chime's Chrome (12:15–13:02 Lagos): Doomsday and Dune 18–24 Dec, The Four 11–17 Dec, at all 7 Lagos Filmhouses. That gave 363 times, 8 of them Closed. The bot still never reads Filmhouse (CINEsync 403s it; rule 6).
   - New source `filmhouse-checked` (`method: "hand-checked"`), reader `scripts/sources/checked.ts` (reads the file, no network), and `scripts/checkedFirst.ts`. The check outranks Lagocine for each film evening at every Filmhouse while it is under two Lagos days old; after that, the newer read wins.
   - `closed?: true` on showings, validated and kept through a failed read. `PRESALE_DAYS` 5 → 7. Booking links go to the film's day page with `?location=`.
   - /code-review medium --fix found 8 issues. The review fixed 4, Claude fixed 2 more (coverage at every Filmhouse it feeds; an old check still leads over an older read), and 2 are left (the Closed look; `pipeline.ts` at 334 lines).
6. **Chime closed Antigravity, Dia and Spotify** so tests could run (memory). Claude also stopped proof's monitor daemon (925 MB, running 2 days) and an orphan `serve-out.mjs` on port 4173.
7. **"I can't see the new dates for Dune and Doomsday on the site. Why? Can we push that to the site?"**
   - **Why:** the site's times change only when the scheduled refresh writes `data/live`. The 12:17 run was before the code went live at 13:40.
   - **What was done:** `data/live` was rebuilt from the 12:17 read already in the repo, with only the hand-checked file added. No cinema site was fetched, because a fourth Lagocine read would break its 3-a-day limit. Every other source kept its read time and health, and 34 showings that had already started dropped out. Pushed as `70ff801`; Vercel success; the live Dune and Doomsday pages show Fri 18 to Thu 24.
   - The rebuild script is `merge-checked.ts` in the session scratchpad, so it will be gone; it ran `refreshLive` with every reader except `filmhouse-checked` throwing, then restored each other source's health and `lastOkAt` from the previous file.
8. **"Add everything we have done to the handoff file"**: this section.

### How a hand check is done (D-200)

- **Page:** `https://www.filmhouseng.com/movies/<page>/showtimes/<yyyy-mm-dd>?location=<slug>`. Film pages are `avengersdoomsday-2026`, `dunepartthree-2026` and `thefour-2026` (see `data/filmhouse-checked.json`). Location slugs: lekki, surulere, circlemall, ikota, palmslekki, oniru, landmark.
- **A wrong slug silently shows the last cinema picked**, so check the cinema name in the page heading on every read.
- Frames and pop-ups are blocked: use one tab, page by page. Keep each `browser_batch` to about 14 actions (42 timed out), and keep each reading in the page's localStorage so a timeout loses nothing.
- Write times as `"HH:MM"` or `"HH:MM Closed"` on the day page that listed them (12:45 AM on the 19 Dec page is `"00:45"` under 19 Dec; inferred, not confirmed). Set `checkedAt` to when the check began, in UTC. Build the file from the readings with a script, never by retyping.
- Then run `npm test -- checked` and commit. The next scheduled refresh carries it. To show it at once without fetching, rebuild `data/live` as in item 7 above.

### Decisions this session

D-198 (Lagocine read past its whole-site robots block under the owner's written yes), D-199 (presale days, a tile per day), D-200 (Filmhouse checked by hand, Closed in the data, seven days on sale). O-25 updated: (a) is done for Filmhouse; the sold-out look is open.

### Watch out

- **Memory:** with Dia, Brave, Figma or Antigravity open, proof's 85% ceiling refuses tests and builds. Ask Chime which apps they can close; never close them for Chime.
- **Commits:** the gate refuses a command that runs `node -e` or edits files and commits in one go. Run `git add … && git commit` on its own. If a commit is blocked, the files come back unstaged, so stage them again.
- **The hand check goes old.** Two Lagos days after the check, its times read "old" and can't be booked (rule 2: shown, never hidden). Lagocine only has 18 Dec for Dune and Doomsday, so the later days have nothing fresher until the check is redone.
- **Lagocine, Filmhouse and Filmhouse's home page each allow 3 runs a day** (`maxRunsPerDay`). Don't run `npm run refresh` by hand on a day the three scheduled runs have already read them.

## Earlier: session of 24 Nov 2026 (afternoon, Lagos): Viva/Nova tomorrow links, outreach follow-ups

**Where we stopped, exactly:** the Viva/Nova fix (D-196) is committed and pushed with its tests, review and verifier (PROGRESS 24 Nov afternoon). Since the last rewrite of this file: tickets on sale before a film opens (D-194, D-195, live: Dune, Doomsday, The Four), the night data limit back to 24 KB (D-193, so the local build passes too), the format-chip fix. Chime enabled Web Analytics and it counts. The launch video is on hold (D-197): neither draft 19 nor 20.

**Next, in order:**
1. **Chime: read and send the three follow-up drafts** in Gmail (ekpenduchimezie1 account; Filmhouse, FilmOne, CINEsync; OUTREACH §4). Log any reply in OUTREACH and `data/sources.json`.
2. **Check the 16:17 refresh** (or the next one Viva answers): Viva's and Nova's tomorrow should have exact `/book/` links near today's (today Nova 34/41, Viva 12/16). If tomorrow's still fail, probe one film page live with a tap (`?date=` page, tap, then look at the date slides); the cause is inferred, not watched.
3. **Launch video:** waits for Chime (D-197).
4. Save the launch-week analytics numbers within the month (Hobby keeps one month).

**Watch out:** memory. Dia, Brave and Figma together hold 10–14 GB; with them open, tests and builds are refused by proof's 85% ceiling. Viva's back end (fusionintel) goes down for hours at a time; a probe then times out and proves nothing.

## Earlier: session of 24 Nov 2026 (night, Lagos): the Cookie bite banner and counting visits

**Where we stopped, exactly:** the banner, counting and About › Privacy are built, checked and committed (D-191, D-192; PROGRESS 24 Nov). Sessions since this file was last rewritten: 22 Nov, the Viva/Nova booking-link fixes (`9ef5cbe`, `31c50ff`; day two is still 1 of 18 exact links, PROGRESS 22 Nov) and the launch video up to drafts 19 and 20 (D-177 to D-190).

**Next, in order:**
1. **Chime: enable Web Analytics** in the Vercel dashboard (Sinima → Analytics → Enable). Then say Sure on sinima.com.ng and look for the view in the dashboard (nothing counts until it's on).
2. **Chime picks draft 19 or 20** of the launch film (`video/launch/renders/`); Claude recommended 19 (the film-cut music lifts on the logo).
3. **Viva/Nova day two:** probe one film page with and without day one's taps (PROGRESS 22 Nov).
4. **Today, Tue 24 Nov:** draft the outreach follow-ups (OUTREACH §4) for Chime.
5. Look into why the local `npm run build` stops on Lagos's data budget while Vercel deploys pass.
6. Save the launch-week analytics numbers within the month (Hobby keeps one month).

**Watch out:** memory. Dia, Figma and Brave together hold 10–14 GB; with them open, builds and e2e are refused by proof's 85% ceiling. A leftover `serve-out.mjs 4173` from a stopped run blocks the next e2e run: stop it first.

## Earlier: session of 20 Nov 2026 (night, Lagos): video script, search leftovers, flaky tests, the Figma storyboard, motion references

**Where we stopped, exactly:** Chime paused for the night ("let's pause here for now … we'll continue tomorrow"). Code and docs are committed and pushed: `f63f9da` (search), `d6b6f61` (M9 test), `17b88aa` (script + D-164/D-165), `bb325f6` (storyboard records). Nothing is running (the board's local server was stopped). Left untracked on purpose (local, like earlier rounds): `docs/design/reference-board/round9-motion.html` and its source `round9-motion/` (a.json, b.json, c.json, build.mjs), plus the older `round8-coming-soon.html` and `mockup/home-screen/`.

**Next, in order:**
1. **Chime picks motion references** on the board (Keep → "Copy my picks" → paste). To reopen it with YouTube working: `cd docs/design/reference-board && python3 -m http.server 8765 --bind 127.0.0.1` (in the background), then `open -a Dia http://127.0.0.1:8765/round9-motion.html`; stop the server after. Opened as a file, YouTube refuses to play (Error 153: no web address). Rebuild after editing the JSON: `node docs/design/reference-board/round9-motion/build.mjs docs/design/reference-board/round9-motion.html`.
2. **Fold the picks into the storyboard** (Figma page Storyboard, section `298:4`), beat by beat; Chime approves it (PLAN week 3).
3. **Choose the video tool (O-15)** with Chime. Candidates on the board's Template sites: Jitter, Figma Motion, Remotion, HyperFrames (installed as a skill here; HTML rendered to video, and it has a handwritten write-on block), Rive, LottieFiles; $0 only.
4. Still waiting on Chime from 19 Nov: the **name server change** at Whogohost (the X card picture), Android checks, the X in-app browser line.
5. Dated: **Tue 24 Nov** draft the outreach follow-ups (OUTREACH §4), show Chime first.
6. Then week 4: Lighthouse ≥ 90 mobile, accessibility pass, both cities on real phones, Doomsday presales check, launch kit.

### What Chime asked this session, and what was done

1. **"Read the handoff file and let me know where we stood."** Summarised.
2. **"So for number 1 to 3, do your recommendation. Then after you're done with everything, we'll think about this storyboard."** Read as Claude's Next list 1–3:
   - **Video script** (D-164): `docs/video/SCRIPT.md`, three scripts; **A, "The evening question" (40 s)** picked; B (two cities) and C (Doomsday countdown) kept; a 15 s cut of A.
   - **Search leftovers** (D-165): search reads all five days (later-day files merged into `/data/search.json`; "2 sinimas on Sunday", "Sunday 4:00 PM · …"); Enter lists the page's own city's Films when it has today's matches, otherwise opens the top result ("Press Enter to open Dune: Part Three."), nothing when nothing matches. Live index est. ~5 → ~10 KB gzipped, fetched only when search opens. Verifier caught Enter counting the wrong city (fixed); /code-review 8 findings, 5 fixed.
   - **Flaky tests:** M9 tab slide test now records each slide as it starts (fixed). `coming.spec.ts:64` **not reproduced** in 29 stressed runs (CPU hogs, 4–12× throttle); left as is.
   - **Gate clash, for next time:** the review agent ran `npm run build` while the gate tested; its prebuild rewrote `public/data` and broke an unrelated spec. Don't let an agent build while the gate runs.
3. **"Can we create a new page on the Figma file and name it storyboard? And let's do the storyboard there."** Page **Storyboard** (after Design System), section "Launch video · Script A · The evening question (40 s)" (`298:4`): header + ten 16:9 beats (frame, time, caption, picture, motion). Beats 04–09 are clones of the real Design screens in a phone; the clones' old Today | Tomorrow is swapped for the Day row (five tiles); beat 06 has the real Stay or Go chip enlarged. Not drawn: 4:5 frames, the Home Screen icon in beat 10. Not yet reviewed by Chime.
4. **"Surf the internet and find out more motion graphics references, so we can copy some elements from them"**, then **"resource websites that have motion graphics templates … won't be bad"**: three research agents → board `round9-motion.html`: 112 references in six sections (Openers 15, Captions 19, The app in motion 20, Stickers and play 20, Logo reveals and end cards 20, Whole launch videos 18) + 14 template sites with free/freemium/paid and the tool each opens in. Each card: beat, the technique to borrow, Keep.
5. **"If I click play, it takes me to the link. So I should be able to play the video on the reference board."** A click now opens a large player on the board (72 own video files, 25 through YouTube; 29 are stills only: GIF-only Dribbble shots and the template sites). YouTube needs the page served over http (above).
6. **"Let's pause here for now. Save our conversation at the end of file."** This section (at the top, where each session's "Now" goes).

### Decisions this session

D-164 (video script A), D-165 (search covers five days; Enter never opens an empty Films).

### Watch out

- **Firecrawl credits** ran low during the research (refresh ~22 h after 20 Nov night). Dribbble, Behance, Canva and Motion Array block plain `curl`; the agents confirmed those pages through Firecrawl.
- The research agents' working files (contact sheets, candidate lists) were in the session scratchpad and will be gone; the JSON and build script are kept in `round9-motion/`.
- Budget unchanged by today's code (search code is in the lazily loaded search chunk); the search index itself is outside the page budget.

## Earlier: session of 19 Nov 2026 (midday to late night, Lagos): handoff list done, calendar fixed for iPhone, pull to refresh, the Home Screen guide

**Where we stopped, exactly:** everything below is committed, pushed (last code commit `75e947f`; handoff `d077f1d` and this update after it) and deploying from main. Nothing is running. `mockup/home-screen/` (the guide's pick page) and `docs/design/reference-board/round8-coming-soon.html` are left untracked on purpose (local, like `mockup/coming-soon/`).

**Phone checks done (Chime, after `d077f1d`):** pull to refresh seen in the Home Screen app ("I've seen the animation"); the guide seen in Safari ("I did Safari and I saw it"). **X: "the picture is not showing"** (WhatsApp shows it): see "The X card" below.

**Waiting on Chime:**
1. **Change the domain's name servers** in the Whogohost client area (sinima.com.ng → Nameservers) to `nsa.whogohost.com` and `nsb.whogohost.com`. Then tell Claude, who checks with `dig`, and retest in X's composer with `https://sinima.com.ng/lagos/film/avengers-doomsday?x=1` (a new address, since X keeps a card per address). If the client area won't allow it, Claude drafts a Whogohost ticket for Chime to send.
2. **Android**, if one can be borrowed: Add to calendar → Google Calendar, and the guide's one-tap install.
3. Chime's call, offered: a line for X's in-app browser ("Open this page in Safari first"), since X's browser may not say who it is and would get Safari's steps.

### The X card (diagnosed after the handoff commit; nothing changed in code)

- **Checked:** every page has og/twitter tags and its PNG (D-149); WhatsApp shows the picture; `robots.txt` is a 404, which lets Twitterbot in.
- **Found:** the registry sends sinima.com.ng to two name servers, `nsc.go54.com` and `nsd.go54.com`. **nsc doesn't answer** (REFUSED on 18 Nov, times out now; rechecked late 19 Nov: still nothing). nsd answers (216.198.79.1). The zone itself lists `nsa.whogohost.com` and `nsb.whogohost.com`, and both answer.
- **Inferred, not proven** (X gives no error): a lookup that tries nsc first waits for it to time out, and Twitterbot gives up sooner than WhatsApp's fetcher. Pointing the registry at the two working name servers removes the wait. This supersedes the "Fri 20 Nov recheck" below.
- If X still shows no picture after the change, look next at the card's size (cards are 300–491 KB; X allows 5 MB) and at `twitter:card` being `summary_large_image`.

### Filmhouse's data, as told to Chime ("How did you get around it to read Filmhouse data? Is it from Lagocine")

Nothing was got around. Filmhouse's **times come from Lagocine** (D-76), which said yes by email on 11 Nov (Paul Sergent: "you can use it freely as much as you want"), credited on About. Filmhouse's own times sit behind CINEsync, which answers our bot 403; we stop there (D-77). Separately, Filmhouse's **public home page** (robots.txt allows it) gives today's featured films and Coming soon dates (D-131, D-152); never its API or ticket pages. Asking Filmhouse directly: onlinesupport emailed 11 Nov (no reply); marketing, FilmOne, CINEsync and the Group CEO (LinkedIn) contacted 17 Nov; follow-ups due **Tue 24 Nov**. Source of truth: `data/sources.json` (`lagocine`, `filmhouse`, `filmhouse-home`).

**Next (Claude's list):**
1. **Video script (30–45 s)**, then the storyboard in Figma: the launch's long-lead item (PLAN week 3). Offer 2–3 scripts to pick from.
2. Search leftovers: Enter with only coming films matching goes to Films where nothing matches; a film only on days 3–5 isn't found by search.
3. Two flaky e2e tests under load (both on main before this session): `coming.spec.ts:64` (a Coming soon card click doesn't navigate) and `motion-m5-m9.spec.ts:150` (the tab slide sampled after it ended).
4. Week 4: Lighthouse ≥ 90 mobile, accessibility pass, both cities on real phones, the Doomsday presales check, launch kit.
5. Dated: **Tue 24 Nov** draft the outreach follow-ups (OUTREACH §4), show Chime first. (The Fri 20 Nov name server recheck is replaced by the name server change above.)

### What Chime asked this session, and what was done

1. **"Where did we stop, and what are we doing next?"**, then **"Yeah, let's start with the tasks"** (the 18–19 Nov list):
   - **Page files without the usual showing id, limit back to 20 KB** (D-156, `690363d`): city and area files drop an id that is `<cinema>_<film>_<startsAt>`; `load.ts` puts it back; later-day files keep theirs (the browser fetches them; old tabs must read them). Lagos 16.8 → 13.1 KB on live data; newest live: 12.5 KB.
   - **Search finds coming films** (D-157) and **a coming film's preview promises no times** (D-158) (`db2c0ae`). Also fixed: tapping search before hydration did nothing (`AppFrame`, e2e reproduces it).
2. **"What is THE FOUR?"**: Funke Akindele's *The Four: No One Fights Alone*, FilmOne, opens 11 Dec 2026. **"Okay, do your recommendation"** → `data/film-titles.json` (hand-kept titles before TMDB's), "The Four" (D-159, `c229175`).
3. **Phone check** (Chime): share card picture shows on WhatsApp; search shows coming films; five days fine; Coming soon "do your recommendation" (kept). PLAN: Five days and Coming soon ticked.
4. **"Start with the free up page size room. Then … the reminder plus share."**
   - Room (`26d80b2`): a source-map build showed Next + React are 133 of ~165 KB per page; ours ~30 KB. Logo data trimmed to file + tile (`logo-tiles.ts`), `Status.tsx` split (`Notices.tsx`, `FormatBadge.tsx`). Sinimas 227.9 → 224.3; Films only 227.7 → 227.2 (now 227.7 of 228 after the features below: **Films has ~0.3 KB left**).
   - Reminder and share were already built in the showing sheet; the iPhone check found the problem below.
5. **"When I click Add to calendar, it downloads a file. So can we fix that?"** A temporary `/cal-test` page with four ways, tapped on Chime's iPhone: only a link to a served `.ics` offered "add it to your calendar". So the build writes `/cal/<film>_<cinema>_<day>-<hhmm>.ics` per showing and `/cal/<city>_<film>_opens-<day>.ics` per coming film, served `text/calendar` (`vercel.json`); the buttons are plain same-tab links (D-160, `73605d4`). Chime, from the Home Screen app: "it did not ask to download. It just popped up" with Add to Calendar.
6. **A screen recording + Design Bookmark's "Pull to refresh" code: "replicate that on all the pages"** → D-161 (`71349a3`): the reference's drop, handle, goo and springs, only in the Home Screen app (Safari has its own), its code loaded only there; a refresh is `router.refresh()` in place.
7. **"Put a pop-up … that encourages the user to add the web app to their home page"** → pick page with A (sheet on a second visit), B (card at the end of Films), C (nudge after Add to calendar); **"let's do A and B together"** → D-162 (`2d068d4`). Then **"Share is under [•••] on Safari, while on Chrome, share is above"** → per-browser step 1 (D-163, `75e947f`).
8. **"Yes"** to updating this handoff (`d077f1d`).
9. **"I've seen the animation … I did Safari and I saw it. So for X, the picture is not showing."** → the name server diagnosis above; Chime to change the name servers.
10. **"How did you get around it to read Filmhouse data? Is it from Lagocine"** → answered above.
11. **"Add our conversation to the Hand off file"**: these items and the two sections above.

### Decisions this session

D-156 (page files without the usual id, 20 KB), D-157 (search finds coming films), D-158 (coming film's preview words), D-159 (The Four, `data/film-titles.json`), D-160 (calendar files at `/cal/`), D-161 (pull to refresh in the Home Screen app), D-162 (Home Screen guide A + B; O-22 closed), D-163 (each browser's own Share).

### Watch out

- **Budget:** Films is 227.7 of 228 KB, a film page's JS 166.4 of 167. Anything new on every page must load lazily (as pull to refresh and the guide do) or the limit needs Chime's OK.
- **A visit** for the guide is a page 30+ minutes after the last (`src/lib/homeScreen.ts`), not the browser session: Safari keeps a tab's session for days.
- **`/cal/` files** are rebuilt with each deploy; a page cached from before a time changed can link to a file that's gone (its 404 is labelled `text/calendar`, from the `vercel.json` rule).
- **Pull to refresh** moves `<main>` with `translate`: a fixed toast inside main (Sinimas' "Saved") jumps during a pull. Known, not fixed.
- **The commit gate refuses a command that edits files and commits in one go**: edit first, then `git add … && git commit` on its own.
- Another session (GlambyPrime) runs a vite preview on `[::1]:4173`; ours binds `127.0.0.1:4173`, no clash. Never kill theirs.

## Earlier: session of 18–19 Nov 2026 (evening to 04:15 Lagos): five days, the share card and Coming soon built and live

**Where we stopped, exactly:** all three features Chime asked for ("Do three of them. So five days, real card, and comming soon") are built, committed, pushed and **live on sinima.com.ng with real data** (checked 04:10 Lagos at 390 px: Coming soon lists THE FOUR 11 Dec, Dune: Part Three and Avengers: Doomsday 18 Dec, Jumanji: Open World 25 Dec; The Hunger Games is left out because it already shows in Lagos, D-154). Commits: `23c0b61` (five days unit 3 + Coming soon data), `bffc762` (data limit 24 KB), `f11ef79` (share cards), `6c2e2f9` (Coming soon screens), then the refresh `2c7a81f`. Nothing is running.

**Waiting on Chime (the phone check):** paste `https://sinima.com.ng/lagos/film/avengers-doomsday` into WhatsApp and X's composer and say whether the picture shows (cards with posters are 300–491 KB; WhatsApp may drop pictures over ~300 KB: if so, make the cards smaller, e.g. a 256-colour PNG measured 105 KB). Then Coming soon and the five day tiles on the phone (five days unit 4, Coming soon unit 3).

**Next (Claude's list):**
1. Shrink the page data files and put the limit back to 20 KB (D-155): stop storing each showing's `id` in page files (it is `<cinemaId>_<filmId>_<startsAt>`, rebuild it on load): Lagos measured 21.9 → 16.8 KB.
2. Search doesn't find coming films (the index has films with showings only).
3. A coming film's share title and description still say "showtimes … with times and where to book": new words needed.
4. Optional, Chime's call: "THE FOUR" stays in capitals (no sure TMDB match; title-casing would also lowercase acronyms like "UFO").
5. Budget headroom is nearly gone: Films 227.6 and Sinimas 227.9 of 228 KB, the film page JS 166.6 of 167 (sample build).

### What Chime asked this session, and what was done

1. **"Do three of them. So five days, real card, and comming soon"**, then for Coming soon **"I don't think we need Mobbin… design it with our style"** (D-150) and **"The coming soon on the other you showed me is approved, so you can build it"** (D-151).
2. **Page budget:** five days put pages 0.3–1.8 KB over. Chime: **"Raise it, go ahead"** → 167 KB script, 228 KB total (D-153, `scripts/check-budget.mjs`).
3. **Live data over its limit** (found by the share card agent at 00:35): with five days, today and tomorrow are full days for every Lagos sinima, `lagos.json` 21.9 KB > 20, so deploys failed (the site stayed on 18 Nov's deploy) and the 06:17 refresh would have failed. Chime: **"Do your recommendation"** → limit 24 KB now (D-155), shrink the file next.
4. **Memory:** Chime closed WhatsApp, Spotify, Google Meet, then Dia, then Framer so builds could run.
5. **"Have you deployed anything? … Stop showing me sample data. I approve everything. Deploy it to the site."** Everything was already pushed (Vercel deploys each push); the screenshots shown were the local sample build. Coming soon wasn't visible because the last live read (18 Nov 16:18) predated the coming-list code, so Claude started the refresh job by hand (`gh workflow run refresh-showtimes.yml`, run 44447671045, 9 min, success); the site rebuilt with the coming films, and the live site was opened in Dia.
6. **"Add our conversation to the handoff file"**: this section.

### What was built

- **Five days, unit 3** (D-146–D-148): date tiles on Films, a film's page and a sinima's page; days three to five fetched from `/data/<city>/<date>.json` when picked; "N of M sinimas" sentence; Sinimas' Day menu with five days.
- **Coming soon, unit 1, the data** (D-152): Filmhouse's home page banner → `coming` list (the sinima's first date, never TMDB's; undated = "Date not announced"); kept through a failed read while the date is ahead (new test in `live.test.ts`); TMDB poster only on a sure match (`pickComingMatch`). Verifier PASS 12/12; /code-review 10 findings, 3 fixed.
- **Share card** (D-149): `src/app/og/site.png/route.tsx` and `src/app/og/[city]/[card]/route.tsx` (route handlers with `force-static` + `generateStaticParams` write real .png files under static export; the `opengraph-image` convention wrote files without an extension), drawn by `next/og` (no new package), fonts vendored as TTF in `assets/fonts/` (OFL; next/og can't read woff2). og/twitter tags on every page (`src/lib/share/meta.ts`, `metadataBase` https://sinima.com.ng). Build +2 s. Verifier PASS (169 pages audited). Differences from Figma left: the no-poster card uses the app's per-film tint, its ticket tilts the app's way, word spacing drifts 2–10 px, "who's coming?" ~12 px wider.
- **Coming soon, unit 2, the screens** (D-151, D-154): Films section (drawn once the page runs, to fit the budget: no section with JavaScript off), the coming film's page (leaf sticker, "Opens … at Filmhouse" chip, "Times aren't up yet…", all-day "Add <date> to my calendar"), share cards for coming films. **Titles:** `scripts/titles.ts` `properTitle`: a title in capitals takes TMDB's once matched (D-152c had said so, nothing did it). The .ics now escapes semicolons (an old bug). TMDB run matched Doomsday, Dune: Part Three, Jumanji: Open World.

### Decisions this session

D-150 (Coming soon from our own style, no board), D-151 (design approved), D-152 (how Coming soon's data is read), D-153 (budget 167/228), D-154 (a film already showing in the city is not "coming" there), D-155 (data files 24 KB for now).

### Watch out

- **The Stop hook runs the full gate (Playwright on port 4173) every time Claude ends a turn.** While an agent or Claude's own background gate holds the port, every turn-end fails "4173 is already used" and burns a round. Don't end the turn while a run is going: wait on it in the same turn.
- **Memory:** builds need ~3.6 GB; proof refuses runs over 85 %. GlambyPrime (another session) keeps vite servers running; never kill them.
- **The page budget only measures the sample build.** Live pages may be heavier; nothing checks that.
- `docs/design/reference-board/round8-coming-soon.html` is an unused board (D-150), left untracked on purpose. `scripts/.probe-days.ts` was deleted (five days done).
- Still open from before: **Fri 20 Nov** recheck `dig A sinima.com.ng @nsc.go54.com` (REFUSED on 18 Nov; if still, draft a Whogohost ticket for Chime). **Tue 24 Nov** draft the outreach follow-ups (OUTREACH §4) and show Chime first.

## Earlier: session of 18 Nov 2026 (12:50–15:00 Lagos): domain live, light by default, five days units 1–2, share card board, day row picked

**Where we stopped, exactly:** five days units 1 and 2 are committed (`d14bcc0`, `38ee393`). **Next: unit 3**, the day row on the pages: date tiles (D-148, Figma Design System › Doc · Actions › "Block · Day row": Day tile 290:86, Day row 290:87) replacing Today | Tomorrow on Films, a film's page and a sinima's page; days three to five fetched from `/data/<city>/<date>.json` when picked (D-147; the page lists the days on disk and how many sinimas list each); the sentence "7 of 21 sinimas have put up Saturday's times so far." through `lib/wording/` (D-146); Sinimas' Day menu with five days. "Two days" is fixed in ~15 places (`Day = 0 | 1` in `src/lib/data/programme.ts`, `select.ts`, the wording files, `Pickers.tsx` and `PickerMenus.tsx`, the e2e specs that use `films.day`, `film.day`, `pick.day`, `sheet.day`). Sample data has a later day only in Abuja (Sun after "now"); Lagos's fixtures hold two days, so e2e for later days uses Abuja or a new fixture. Then delete `scripts/.probe-days.ts` (untracked; never commit it).

**Share card update (resumed 18 Nov, 17:30–18:30 Lagos):** the pick page was vetted (notes moved off the posters, title and line kept together, logo moved top left because X labels the bottom-left corner with the domain) and Chime picked **A** (D-149). In Figma: Design screens › section "Share card" (292:8687): film card (Ghost Soldier, real poster), no-poster card, site card, 1200 × 630, bound to Sinima tokens. **Next for it: the build** (one image per film per city at build time, plus the site's; `og:image`, `og:title`, `og:description`; check in WhatsApp and X's composer). First five-day refresh (16:17): 9 min, day files 3–7.4 KB, no failures.

**Share card (D-145), earlier the same day:** Chime picked Fixtured, Letterboxd and Pangea for visual style (`docs/design/reference-board/round7-share-answers.txt`): "combine all this design and design it in our own style. Don't just design it how it is." A first pick page is written but **not yet vetted or shown**: `mockup/share-card/index.html` (local): three directions (A on the page, B the poster's own light, C the ticket), each on Ghost Soldier (real TMDB poster), Loving Itohan (no poster), the site's own card, and in WhatsApp and X. No counts or "today" on cards (chats keep the picture for days). **Next:** render it, check every frame (clipping, the no-poster cards, contrast on B, the ticket mask on C), fix, then open it in Dia for Chime. Coming soon (D-144) comes after.

**Paused 18 Nov ~14:45 Lagos** at Chime's request until their usage limit resets; resume with the share card page, then five days unit 3.

**Check at 16:17 Lagos today:** the first five-day refresh (`gh run list --workflow refresh-showtimes.yml`): its run time (limit now 30 min; last two-day run 9 m 26 s), the day files in `data/live/<city>/`, their sizes in the log (20 KB each), and any "stopped at" / "no day page … yet" notes.

### What Chime asked this session, and what was done

1. **"Where did we stop?"**, then **"Check the domain"**: sinima.com.ng is live (200; www 308 to it; certificates to 16 Feb 2027). One of the registry's two name servers, nsc.go54.com, answers REFUSED; nsd answers. **Recheck Fri 20 Nov** (`dig A sinima.com.ng @nsc.go54.com`); still refused → draft a Whogohost ticket for Chime.
2. **Light by default** ("I want the default to be light mode, then you can pull it if you want dark"): D-143. The phone's setting is no longer read; the cord still switches and is remembered. `07e74b2`.
3. **"What's next? What feature would help?"**, Chime proposed Coming soon: agreed (D-144, O-21 closed). Claude proposed share cards; Chime: yes, from Mobbin references (D-145). Order: five days, share card, Coming soon (PLAN week 3).
4. **Five days cut-off:** "Do your recommendation" (D-146): every day any sinima lists is shown, later days say how complete they are. Measured counts in PROGRESS.
5. **Day row:** "B" (D-148): date tiles. Mockup `mockup/day-row/` (local). In Figma.

### Watch out

- A verifier agent ran the full gate itself despite being told not to, and the Stop hook's gate collided with it on port 4173 twice. Tell verifiers explicitly "do not run gate.mjs".
- Grand: its weekday tabs are this week's; the reader stops at Sunday, so on Sundays Grand has no Monday times (correct, rule 8).

## Earlier: session of 18 Nov 2026 (01:00–04:00 Lagos): answers to the open calls, sinima wording, dark-mode fixes, the domain, five days

**Where that session stopped:** Chime said "go ahead" to five days (D-142). Step 1, measuring how many days each source publishes, ran this session (a one-off script, `scripts/.probe-days.ts`, untracked: it reads every cleared source with the real readers and polite rules, asking for 7 days, and writes nothing). Its results are below (finished 03:45). **Next:** rerun it for Lagocine (5 days) and EbonyLife, Viva and Nova, then report the per-sinima table and a proposed cut-off for "enough sinimas have listed this day" to Chime, get a yes, then build (readers to `daysAhead` 5, a data file per day, the day row in place of Today | Tomorrow; design first). Then delete `scripts/.probe-days.ts`.

Everything else below is committed and pushed (last commit after `9f4a843`). Nothing is running.

### What Chime asked, and what was done

1. **"Where did we stop?"** then **"write all the decisions in plain English so I can reply"**: a numbered list of 16 open calls. Chime's answers are D-136: keep 1, 2, 3, 7, 8, 9 and "everything you said, keep" (10–16: Galleria and Filmworld as they are, Ozone and Sky on Lagocine, push after launch, the video tool at the storyboard). The stale Open questions (O-3, O-4, O-5, O-6, O-8, O-9, O-11, O-12) are marked closed; the 11 Nov permission table is marked as history.
2. **The Jays' logo** ("There's no way they don't have a logo"): it was never missing, only unsaved. From thejayscinemas.com's own site icon, on a fill tile (`public/logos/jays.png`). Then **The Jays fills Abuja's fourth title sticker** (D-141).
3. **The Your sinimas tab count counts only the page's city** (D-136, Claude's recommendation): the root layout hands down each cinema's city (`CinemaCities`).
4. **Dark mode only** (D-137): the Today | Tomorrow pill was the track's own #18181b (now `--segment-thumb`, #3f3f46); every dropdown's highlight was 2 % off the menu (now `--hover-fill-menu` / `--hover-fill-option`, #27272a). Light mode byte-identical. `tests/e2e/dark.spec.ts`.
5. **"cinema" → "sinima" everywhere a visitor reads or hears it** (D-138): tabs "Sinimas" and "Your sinimas", "Sinimas in Lagos", counts, sheets, About, the calendar file, titles, meta and manifest. Chain and source names, URLs, ids and developer messages unchanged. Flagged once, built as asked: a sinima page's top bar now says "Sinima" (the app's name); search engines match "cinema" more; Figma still says Cinemas.
6. **"Maybe Or Maybe Not" vs "Maybe… Maybe Not"**: neither is on TMDB or in any article found, so they stay apart (rule 8). If Chime knows they are one film, add an alias in `data/film-aliases.json`.
7. **Why only two days**: readers fetch 2 (`daysAhead`), page files keep 2, the switch has two places; Lagos's two days are 16.3 of the 20 KB data budget. Chime asked which is better; Claude: five, each day shown only once enough sinimas list it (D-142).
8. **A $5 domain** (D-139) → **sinima.com.ng** (D-140). See "The domain" below.

### The domain (sinima.com.ng): live since 18 Nov (checked 12:55 Lagos)

`https://sinima.com.ng` 200, `https://www.sinima.com.ng` 308 to it, certificates valid to 16 Feb 2027 (Vercel renews them). The zone was created after all. **Open:** nsc.go54.com, one of the two name servers the registry lists, answers REFUSED for the name (nsd answers); recheck with `dig A sinima.com.ng @nsc.go54.com` and if it's still REFUSED on 20 Nov, Claude drafts a Whogohost ticket for Chime to send. The address goes into the code with the launch kit's link card. Details in PROGRESS. The notes below are the night's history.

### The domain (sinima.com.ng), state when the night session ended

- **Bought** by Chime at Whogohost (GO54): invoice #2428227, ₦3,225 with VAT (Paystack ₦3,375.64), 18 Nov 02:54 Lagos. Panel: Active, auto-renews 18 Nov 2027 at ₦7,200. **No ID protection** (₦9,000 upsell): the .ng registry already redacts every owner's details (checked google, jumia, whogohost, qservers, truehost .com.ng). Domain lock and ID protection in the panel's "Action needed" box are upsells; nothing is needed.
- **Vercel: done** (Chime approved in chat). The Vercel project is **`lagos-showtimes`** (not `sinima-app`; it serves sinima-app.vercel.app) in team `ekpenduchimezie1-gmailcoms-projects`. Added `sinima.com.ng` → Production (Vercel's "redirect apex to www" unticked) and `www.sinima.com.ng` → 308 to `sinima.com.ng` ("include apex and www variants" unticked). Both show Invalid Configuration until DNS exists.
- **Whogohost DNS: stuck.** "DNS Zone Not Created"; Create DNS Zone asks for an IP; with 216.198.79.1 it spun and returned to the empty form twice, no error. At the same time the .ng registry had **no record** of sinima.com.ng (`https://rdap.nic.net.ng/domain/sinima.com.ng` → 404; Whogohost's own domain → 200), and no "domain registered" email had come. Likely the registration hadn't reached the registry yet (guess, not confirmed).
- **When Chime says "check the domain":** 1) RDAP above; when it's 200, 2) Whogohost › Domains › sinima.com.ng › Manage DNS › Create DNS Zone with IP **216.198.79.1**, 3) make sure the zone has **A @ 216.198.79.1** and add **CNAME www a8592d53f44e5350.vercel-dns-017.com.** (checked: it resolves to Vercel's 216.198.79.1 and 64.29.17.1), deleting nothing (Chime's approval covered only adding these two; ask before removing any default record Whogohost adds), 4) Vercel › lagos-showtimes › Domains › Refresh until both are valid, 5) `curl -I https://sinima.com.ng` 200 and `https://www.sinima.com.ng` 308, sinima-app.vercel.app still 200, 6) then make sinima.com.ng the site's address in the code (link card, About, README, docs) and commit. If the registry has it and the zone still won't create: Chime opens a Whogohost ticket (Claude drafts; Chime sends; support PIN is on the panel's dashboard).
- Chime's worry "will the domain make the site slower": no; same Vercel servers, one cached DNS lookup. Measure both addresses once live.
- Browser: Chime's Brave has the Claude extension; it can't read vercel.com page text (screenshots work). Claude can't see tabs Chime opened, only its own group.

### Days probe (D-142 step 1), 18 Nov ~03:30 Lagos

Read at 02:43 UTC on Wed 18 Nov, each source asked for 7 days. Showings per day (`-` = none):

| Sinima | Wed 18 | Thu 19 | Fri 20 | Sat 21 | Sun 22 | Mon 23 | Tue 24 | Days |
|---|---|---|---|---|---|---|---|---|
| Blue Pictures Onikan | 7 | - | - | - | - | - | - | 1 (today only, by design) |
| Genesis Ceddi Plaza | 21 | 18 | - | - | - | - | - | 2 |
| Genesis Festac | 15 | 15 | - | - | - | - | - | 2 |
| Genesis Maryland | 17 | 17 | - | - | - | - | - | 2 |
| Genesis Purple Lekki | 17 | 16 | - | - | - | - | - | 2 |
| Silverbird Ikeja | 28 | 28 | - | - | - | - | - | 2 |
| Silverbird SEC (Abuja) | 30 | 30 | - | - | - | - | - | 2 |
| Magnificent Ikorodu Road | 34 | 34 | 34 | - | - | - | - | 3 |
| THC Agege | 11 | 11 | 12 | 13 | 13 | 11 | - | 6 |
| Grand Lekki | 12 | 12 | 12 | 12 | 12 | - | 12 | 6 of 7 (undated weekday tabs, D-123 c) |
| Silverbird Jabi (Abuja) | 24 | 27 | 25 | 25 | 20 | 25 | 25 | 7 |
| Silverbird Galleria | - | - | - | - | - | - | - | its Veezi page is empty |

**Not measured, and they matter most:**
- **Lagocine** feeds 10 cinemas (Filmhouse's 7, Filmworld, Ozone, Sky). Its 24 Nov page answered 404 and the reader dropped the whole run, so its range is fewer than 7 days but unknown. Rerun asking 5, then 6.
- **EbonyLife, Viva, Nova (Lagos and Abuja):** one day's page timed out at 30 s and each run lost all its days. Rerun them alone.

**What it suggests (inferred, not proven):** most sinimas publish through Thursday. In Nigeria new programmes start on Friday, so a new week appears around Wednesday or Thursday. On launch day, Tue 15 Dec, Friday's Doomsday times will exist only where a sinima has opened presales. Genesis lists about 3 days on its location pages (genesis.ts comment) but our reader returns 2, so check whether the reader drops day 3. With "show a day once enough sinimas list it", days 3 and later would show today for only 3–4 of the 11 measured. Put this to Chime before building: five days as agreed, with mostly-empty later days hidden until cinemas publish them.

`scripts/.probe-days.ts` (untracked) reruns this: `node scripts/.probe-days.ts > out.json`. Delete it once the build is done.

### For Chime

- Answer when the days table is ready: the cut-off and the day row design.
- ~~Say "check the domain"~~: live 18 Nov 12:55 (one name server still refusing; recheck 20 Nov).
- Phone checks still waiting: review rounds 1 and 2, the motion audit, both cities, a trailer, the side panel and scrollbars on the computer, and now dark mode, The Jays' sticker and the sinima wording.
- **Light by default (D-143, 18 Nov 13:30):** done and pushed; check on the phone with it set to dark: the site should open light, and the cord turns it dark.
- **Tue 24 Nov:** if Filmhouse, CINEsync, the Filmhouse Group CEO or FilmOne haven't replied, draft the follow-ups (OUTREACH §4) and show Chime the text first.

### Watch out

- Don't run `npm run build` or a Playwright run while the proof gate's e2e runs (port 4173 and `out/`): twice this session a review agent's build broke the gate's run ("1 error was not a part of any test"); each failing test passed alone.
- The proof gate refuses `git commit` in the same command as a file-changing script: make changes first, then `git add … && git commit …` on its own.
- Wording tests: the copy now says sinima; a new string about cinemas should too (chain names excepted).

## Earlier: session of 16–17 Nov 2026: posters on MTN, 12-hour clock, live data in both cities, Filmhouse outreach

Everything below is committed and pushed (last code commit `57a1c9d`; the refresh job commits data on its own). The full gate passed on each commit. Nothing is running.

### What Chime asked, and what was done

1. **Posters missing on MTN (D-113):** MTN blocks `image.tmdb.org`. Posters now load from Sinima's own `/poster/<w154|w342|w500>/<file>`, which `vercel.json` rewrites to TMDB (cached at Vercel's edge). Off Vercel the pages ask TMDB directly. Checked live with TMDB blocked in WebKit.
2. **12-hour clock (D-114):** `formatTime` says "7:30 PM" (no-break space); calendar file names keep "1930"; shared text uses a plain space.
3. **Security notice (D-115):** Next.js 16.4.6 (GHSA-mfr8; not reachable on a static site); `npm audit` 0.
4. **Live data, then "do everything" (D-116 to D-127):**
   - `refresh --live` reads every cleared source with a reader through `scripts/sources/polite.ts` (our bot name, robots.txt per path and per redirect hop, 5 s per host, a refusal is final) and `scripts/sources/browser.ts` (the same rules in a headless Chromium for script-built sites). Output in `data/live/` (committed). `prebuild` runs `refresh --build` (live data if present, else sample). Tests and CI always build on sample data.
   - **Own readers** (D-122 to D-125): Silverbird's Veezi pages (Ikeja, Galleria, SEC, Jabi), Genesis (Lekki, Festac, Maryland, Ceddi Plaza; ~30 pages a run, flagged in D-123), Grand, Blue Pictures, Viva, Nova (Lagos and Abuja), EbonyLife, THC, Magnificent.
   - **Lagocine** now feeds Filmhouse's 7, Filmworld (its Veezi page was empty overnight), and Ozone and Sky (D-127: Ozone answered 403 from GitHub's servers).
   - **Abuja** is a real city (D-120, D-121): areas with a `city`, five cinemas (The Jays has no times online), every `/abuja/…` page built like Lagos.
   - **Film matching** across sources (D-119): case and subtitle merges ("AGBARA NLA" → "Agbara Nla: The Return"), `data/film-aliases.json` for the rest. A failed source keeps its last good rows, marked failing, with a GitHub warning.
   - **Data budget per city** (D-126): pages load `lagos.json` or `abuja.json`, each ≤ 20 KB gzipped.
   - **Trailers** (D-117): "Watch the trailer" on a film's page opens YouTube; `scripts/tmdb.ts` keeps one official trailer per film and looks up the live films too.
   - **Tests** run on a fixed clock (D-118): every e2e spec imports `test` from `tests/e2e/test.ts` (noon on the sample day); offline tests opt out.
5. **Refresh timer "now, not at 4 PM" (D-128):** GitHub's schedule never fired, so cron-job.org (in Chime's Brave) calls `workflow_dispatch` at 06:17, 12:17 and 16:17 Lagos. Chime pasted only the token; it needed Actions read **and write** (Chime said yes) before GitHub answered 204. The 16:17 run (15:17 UTC, 6 m 42 s) started and succeeded on its own.
6. **TMDB secret:** `TMDB_READ_TOKEN` copied from `.env.local` into GitHub Secrets with `gh secret set` (never printed), on Chime's "copy it".
7. **Filmhouse outreach (OUTREACH §4):** emails 4a (Filmhouse sales, cc info) and 4c (CINEsync) sent from Chime's Gmail; 4b (FilmOne) is a Gmail draft (the safety check stopped the third send); LinkedIn InMail to Kene Okwuosa (Group CEO) sent 15:32; Instagram on hold ("Leave Instagram for now").
8. **Lagocine (D-129 → D-130 → D-132):** Claude's reply to Paul Sergent promised his line on every page without Chime seeing it, and built it (D-129). Chime: "I'm not going to add that." Reverted (D-130). Chime's call: no correction email; Lagocine is credited on /about, where every source's name now links to its own site (new tab), and Lagocine's 11 Nov yes is recorded so it shows "In use" (D-132, closes O-18). Memory saved: `no-promises-without-review`.
9. **Alternatives that need no manual entry → option B, Filmhouse's featured films (D-131):** source `filmhouse-home` (Filmhouse's public home page, one request a run) reads the banner films whose next show is today. Shown only on a Filmhouse cinema with no showing at all, only that day: "Filmhouse's home page features … today." on its Cinemas row, area card and page ("All times are on Filmhouse's site."). Never times, never "is showing".
10. **Cinema page with no films** (`57a1c9d`): `filmsNote` returns nothing when a cinema has no films, never "0 films today · all started".

### Live state (17 Nov, after the 16:17 Lagos run)

- Lagos: 446 showings across 21 cinemas, Filmhouse included (89 showings: Lagocine lists Filmhouse's times again). Abuja: 129 showings, 4 cinemas. No Sample banner.
- Not readable: Filmworld's and Silverbird Galleria's Veezi pages are empty; The Jays has no times online.
- The featured-films line appears only if Filmhouse's times drop off Lagocine again.

### For Chime

- ~~Send the FilmOne email~~: sent 17 Nov 20:52 UTC (Chime: "send the FilmOne email as well"). Filmhouse's cc to info@filmhouseng.com bounced (internal senders only); sales@ took it. The connector sends links as Google redirects (OUTREACH §4).
- Confirm D-121 (Abuja's areas), D-123 (Genesis's ~30 pages a run, Grand's undated tabs), D-127 (Ozone and Sky on Lagocine).
- Check on the phone: ~~posters on MTN~~ (Chime, 17 Nov: "the MTN is working now on the phone"), Abuja's tabs, a trailer.

### Waiting on replies

- Filmhouse (sales@), CINEsync, Kene Okwuosa (LinkedIn), FilmOne (sent 17 Nov). **Tue 24 Nov:** if nobody has replied, draft the follow-ups in OUTREACH §4 and show Chime the exact text before anything goes.

### Watch out

- The GitHub secret `TMDB_READ_TOKEN` is set (17 Nov, from `.env.local`): each refresh looks up new films on TMDB; first run with it, 13:47 UTC, rewrote credits.json.
- `npm run build` builds on live data. Since 17 Nov that no longer matters for the tests: Playwright always rebuilds `out/` on sample data at 08:00 Lagos before it runs, the proof gate included (it sets `CI=true`, which used to serve whatever `out/` held). Only GitHub's CI e2e step serves its own prebuilt `out/`, and it says so with `E2E_PREBUILT=1`. So the gate's e2e takes about a minute longer (the build).
- **GitHub CI was red on every run until 17 Nov** (the same Linux-only failures). Fixed in the commit after `a10162d` (PROGRESS, "GitHub CI: the tests that failed on Linux every run"). New for tests: call `live(page)` from `tests/e2e/helpers.ts` after a `goto` or `reload` before reading a list or tapping (it waits for `html[data-now]`). Review agents must not run `npm run build` while the gate's e2e runs.
- The mockups `mockup/round4*`, `mockup/r6/` and `mockup/motion-audit/` stay local (Chime, 17 Nov): they are listed in `.git/info/exclude`, never committed.
- The timer's token (`sinima-refresh-timer`, the key that lets cron-job.org start the refresh) expires 17 Nov 2027; renewing it is in PLAN §After launch, due by 1 Nov 2027.
- The proof gate runs the full e2e after each reply; don't start a second Playwright run beside it (port 4173).
- The refresh job is started by cron-job.org at 06:17, 12:17 and 16:17 Lagos (D-128); GitHub's own schedule never fired and was removed. The token `sinima-refresh-timer` (Actions read and write on this repo only) expires on 17 Nov 2027: renew it and paste the new one into the cron-job.org job's Authorization header before then.
- Never send or promise anything in Chime's name that Chime hasn't read: quote every new "I'll…" line first.
- Review leftovers worth doing: Sky's day check needs the live page looked at; the 30 s wait after a click in browser.ts; tmdb.ts and the pipeline find a film's spellings two ways.

## Earlier: session of 16 Nov 2026 (afternoon), round 2, lighter hovers and the motion audit

Everything below is committed and pushed (last commit `fc3bcdc`); the full gate passed on it.

### What Chime asked, in order, and what was done

1. **Review round 2 (D-109)** from a screen recording (BetterShot_2026-11-16-14-37-16.mov):
   - Cinemas page with hearts: approved.
   - Tab change looked instant: page slide 12 px / 220 ms → 40 px / 300 ms (`--dur-page`).
   - Pickers (Area, Day, Format) and "Lagos ⌄" covered their own button: on a computer they are now Design Bookmark's **Spring dropdown** (`ui/SpringMenu.tsx`, their springs as-is), 8 px under the trigger, no scrim, chevron turns up (`--spring-chevron`), picked value rolls in (`--spring-roll`), press spring (`--spring-press`). Phones keep sheets. The computer menus load lazily (`cinemas/PickerMenus.tsx`).
   - Toast too dark: `--toast-info` blue-600, `--toast-error` (Figma red/500 deepened); `tone` prop. Chime will send Figma's own toast colours later.
   - Pull cord: bulb drawn before the shade, so it is half hidden, like the reference.
   - Chime's call on the city tip: "just do your suggestion": the computer city menu shows "To see both cities at once, search: results are grouped by city."
2. **Hovers too dark (D-110, then D-111):** one token for every grey hover: `--hover-fill` (surface + 2 % text colour), `--hover-fill-raised` (chips, 2 %), `--hover-fill-page` (rows on the page, 1 %), sheet close 3 %. `tests/unit/hover-fill.test.ts` fails if a stylesheet mixes its own grey again.
3. **Motion audit (D-112):** Chime asked to use the 18 skills in the right order to check every animation, 60 fps, what to cut, what to add. Order used: improve-animations → review-animations (by hand) → animation-performance → remove-animations (report only) → find-animation-opportunities → animation-vocabulary. Pick page: `mockup/motion-audit/index.html`. Audit files (scratchpad, not in the repo): 1-survey-review.md, 2-performance.md, 3-cut-add.md, results-*.json, results-latency.txt. Chime: "do all your recommendations": 22 built in 8 units (F1–F13, C4–C9, N1–N3); kept as they were: 40 px page slide, nav icon pop, card lift. Full list and numbers in PROGRESS's top entry.

### Measured results (Chromium, phone at 4x/8x CPU)

- Every animation itself holds 60 fps; dropped frames are React drawing a new page or list.
- Tab switch: forced layouts 354 → 28 (34 → 11 ms) at 4x; at 8x still 6–10 missed frames (11 before).
- Tap to first frame at 8x: heart 122–137 → 7–12 ms; Today/Tomorrow 91–95 → 7–9 ms.
- Budget: the wordmark moved out of every page's script into `public/brand/wordmark.svg` (CSS mask; forced-colours fallback; cached by the service worker on install): about 2.6 KB JS and 2.4 KB HTML less per page. Heaviest page 163.5 of 165 KB JS.

### Partly done, on purpose (told Chime)

- F2: the nav pill still moves on the page's thread (it pauses with its tab names while React draws a new page); only the forced layouts were removed.
- F3: only the heart and Today/Tomorrow defer their work; a poster's press is already instant CSS.
- F7's aside: the browser's own Back button makes no poster travel (the in-app back does).

### New pieces to know

- `ui/inputMode.ts`: `html[data-input="keys" | "pointer"]` and `byKeys()`. CSS turns motion off under keys (sheets, search panel, chevrons, tick, share ✓); scripts ask `byKeys()` (pop, bump, let go, Show more).
- `html[data-arrived]` (set in `tabSlide.ts` on every page after the first): hero stickers and the film poster press on only on a fresh page.
- `ui/motion.ts`: `afterPaint()` (scheduler.postTask background, else rAF + setTimeout), `bump()` (the Your cinemas count), `pop()` (per-keyframe easing).
- `PosterTravel.tsx` `onShare`: rewrites the view-transition group's keyframes into one transform.
- `Toast` `stamp` prop restarts its time without remounting; it leaves with `data-leaving`.
- `SpringMenu` exposes `data-state` (open, closed, moving) for tests.

### Waiting on Chime

- Phone check of rounds 1–2 and the audit (iPhone Safari and one Android): the swipe and catch, nav springs, pull cord, poster travel, hearts.
- Figma's toast colours (info, error, maybe success).
- Their own run of `/review-animations` (final strict pass) and `/learn-taste` (save this session's corrections): only Chime can start those.
- Still open from before: D-108 (late-loaded code and the page limit), TMDB logo (D-99 i), Abuja's cinemas, focus after Show more / letting go.

### Next steps (offered, not started)

- Run **mobile-native** (phone details: touch, Safari, 100vh, notch) and **break-ui** (worst-case data) over the new motion: the last two steps of the order given to Chime.
- Fix the real GitHub CI the same way as below (it builds at the real hour, so cinema-screen's first test would fail there late in the day).

### Gotchas

- **Before committing, build with the sample data at 08:00:** `node scripts/refresh.ts --fixtures --now "$(TZ=Africa/Lagos date +%F)T07:00:00Z" && npx --no-install next build`. The proof gate runs Playwright with CI=true, which serves the existing out/; a plain `npm run build` late in the day drops the day's earlier showings and fails `cinema-screen.spec.ts:23`. It is not flaky.
- Tests that freeze the clock (paused) can't run rAF or setTimeout; deferred work uses `scheduler.postTask` where it exists, so Chromium tests still see it.
- Poster-travel tests need the 1.5 s wait after `goto` (prefetch), or the click is a plain navigation with no transition.
- Touch-drag tests: a fast pull is a flick and closes the sheet; pull slowly to test a snap-back.
- Memory: Figma and Dia open together leave too little room for a build; one dev server at a time.
- The JS budget has about 1.5 KB left on the heaviest page: anything for one screen should load late.

## Earlier: review round 2 built (16 Nov 2026)

**What Chime asked (D-109):** the Cinemas page is approved; the tab change still looked instant; the pickers and "Lagos ⌄" covered their own button: drop them under it as Design Bookmark's Spring dropdown, with the chevron turning up; a lighter toast, coloured by context (error: a soft red); the bulb half hidden in its shade like the reference.

**Built:** see PROGRESS's top entry. New: `ui/SpringMenu.tsx` (+ `springMenu.module.css`), `ui/useDesktop.ts`, `cinemas/PickerMenus.tsx` (lazy, computer only); `--spring-chevron`, `--spring-roll`, `--toast-info`, `--toast-error` in tokens.css. Tests wait on the menu's `data-state` ("open", "closed", "moving"): it moves on rAF springs, not web animations.

**Waiting on Chime:** the review of round 2; Figma's toast colours (info, error, maybe success); everything listed under round 1 below.

**Gotchas:** the JS budget is nearly full (164.9 of 165 KB on film pages): anything new for one screen loads late. Figma and Dia open leave too little memory for a build.

## Earlier: review round 1 built (16 Nov 2026)

**What Chime asked (D-106):** after reviewing the site on desktop and phone (screen recording) with two Design Bookmark references: new favicon; the ticket sticker's outline cut off in dark mode; state changes and hovers animated everywhere; Figma's Cinemas tab icon; quick saving (heart on Cinemas rows, + on Your cinemas opens a list to tick); motion between pages; the nav moving like Design Bookmark's Bottom bar; the theme switch as their Pull cord (D-107: the new theme floods out of the bulb); posterless films in several colours.

**Built (R1–R10, all green, full gate passed):** see PROGRESS's top entry for the parts and files. Key new files: `ui/navSprings.ts`, `ui/spring.ts`, `PullCord.tsx` + `pullCordPhysics.ts` + `pullCord.module.css`, `yours/PickCinemas.tsx`, `ui/hover.module.css`... and the `D-106 c, d` blocks at the end of most component stylesheets.

**Waiting on Chime:** the phone check (the cord's drag, the nav springs, the light flood in iPhone Safari), D-108 (whether late-loaded code counts in the page limit), then the next animation references. Still open from before: TMDB logo (D-99 i), Abuja's cinemas, focus after Show more / letting a cinema go.

**Gotchas:** review agents run the full gate and hold port 4173: wait for their run before the gate (`until ! kill -0 <pid>`), never kill it. The nav springs and cord physics load late (budget): tests wait for `nav[data-live]` and the cord's `data-ready` (after a hover). Chromium holds touch moves under ~15 px.

## Earlier: the motion pass, all 11 units built (16 Nov 2026)

**What happened:** Chime noticed little motion; build units 1–13 had never run the 18 design-engineering skills D-82 asked for (D-102). Step 1, `find-animation-opportunities`, gave seven proposals on `mockup/motion-picks/index.html` (live Now/Proposed demos). Chime kept all seven and added five of the six left-out ideas (D-103). Page limit raised to 225 KB (D-104). Where the build differs from the demos: D-105 (a)–(g).

**Built (M1–M11, PLAN week 2):** M1 the day's list follows Today | Tomorrow (`ui/useSwapIn.ts`) · M2 Show N more wave (soon.module.css) · M3 Save pops the heart, letting go travels (`ui/motion.ts` pop, `ui/useFlip.ts`) · M4 a showing starts while watched (`useJustStarted`, `ui/started.module.css`) · M5 Where on a first visit (`where/arrive.module.css`) · M6 ring glides, number rolls (`ui/countdown.module.css`) · M7 cards lift under a pointer (`ui/hover.module.css`) · M8 search results fade in as they join · M9 tab tap slides the page (`ui/tabSlide.ts`) · M10 swipe a sheet down (`ui/useSwipeDown.ts`) · M11 the poster travels to the film page (`ui/PosterTravel.tsx`, React ViewTransition, globals.css). Tests: `tests/e2e/motion*.spec.ts`.

**Waiting on Chime:** feel it on the phone (the swipe and the poster travel above all; iOS needs a real device), then send their own animation references (D-82). Still open from before: the TMDB logo (D-99 i), Abuja's cinemas, D-91–D-101 calls, focus dropping after "Show more" and after letting a cinema go (pre-existing).

**Gotchas from this pass:** the build's CSS minifier writes `220ms` as `.22s` (read tokens through `ui/motion.ts`); CSS modules' load order is not fixed, so an override of another module's rule needs higher specificity (see started/hover modules); tests should check what is drawn (computed styles), not only animation names; review agents rebuild `out/` and hold port 4173, so wait for them before the gate; Chromium holds touch moves under ~15 px.

## Earlier: building the Figma design into the site, all 13 units done (16 Nov 2026)

**What Chime asked (D-82):** build the Figma design into the site, exactly, with motion, using the 18 design-engineering skills (routing in `~/.claude/CLAUDE.md`, detail in `~/.claude/design-skills-guide.md`). Chime reviews when the build is done, then adds their own animation references. **Take every value from Figma exactly (D-83)**: raise a concern once, then build what Figma says.

**Units (PLAN week 2):** 1 foundation ✅ (`07cd9a0`) · 2 shared components ✅ · 3 Films ✅ · 4 Film + showing sheet ✅ · 5 Search and city ✅ · 6 Cinemas ✅ · 7 Area ✅ · 8 Cinema ✅ · 9 Starting soon ✅ · 10 Your cinemas ✅ · 11 About, 404, Offline ✅ · 12 Where are you watching? ✅ (D-101) · 13 city layer ✅ (D-100, built before 12). Last commits: `83176ea` (11), `09fef04` (13), `09d530c` (12), all through the full gate and pushed.

**Waiting on Chime (16 Nov, end of the build):**
- **Review the built site**, then add their own animation references (D-82). Not yet seen on Chime's phone: the location prompt on `/`, offline, installing the site as an app.
- **TMDB logo:** About shows Figma's navy "TMDB" word chip; D-09 asked for TMDB's own logo. Keep the chip, or use TMDB's approved logo? (D-99 i)
- **Page budget (D-90):** set the limit from the measured pages now that unit 12 is done. Starting soon is at 217.0 and Films 216.9 of 217; no more raises were promised, so any new feature must fit.
- **Abuja's times:** Abuja's tabs say "Abuja's cinemas are being added" until its cinemas (D-79) are in `data/cinemas.json` with saved sample pages (PLAN week 2, D-100 a). Its card on `/` uses Figma's district names, not data (D-101 b).
- **Open calls to confirm or change:** D-91 to D-101, each lists its (a), (b)… Notable: a footer link to About on every page (D-99 b); the location distances, 80 km Lagos / 100 km Abuja (D-101 a); offline keeps the Sample note under Figma's offline banner (D-99 h); the desktop header ends at 1340 where Figma's navbar runs to 1372 (unchanged since unit 3).

**Next for Claude, once Chime answers:** the budget limit; Abuja's cinemas and saved pages (fetch nothing until Chime says so; sources must be cleared, rule 6); then PLAN week 3 (readers per source, refresh workflow).

**Unit 1 (done):** `src/styles/tokens.css` holds Figma's tokens under Figma's CSS names (`--p-*`, `--bg-page`, `--text-primary`, `--space-16`, `--radius-card`, `--type-*` font shorthands, `--fx-*` effects, `--ease-out/-in-out/-drawer`, `--dur-*`); old names (`--color-*`, `--s*`, `--r-*`) point at them until each component is rebuilt, then go. `docs/design/figma-tokens.json` + `tests/unit/tokens.test.ts` hold the two together. Fonts: Urbanist (22 KB, wght 300–800) and Story Script (6 KB: a–z, 0–9, A I L M X and ! ? . , ' ’ … -; re-cut with fontTools if a note needs another character). Dark mode is a stand-in (not designed).

**Unit 2 (done, D-84):** the shared components are in `src/components/ui/` (Icon, Actions, SearchBar, SectionNav, Cards, Status, Sheet, Stickers), one CSS module per group so a page only carries what it uses. They take plain props (strings, `startsAt`, `now`), never fetch data, and draw no relative words until `now` is set (rule 3). See them all at `/kit` (not linked, noindex); `tests/e2e/kit.spec.ts` holds them to Figma's sizes and the rules. Old components (`src/components/*.tsx`, `sinima.css`) still drive the screens: each screen unit swaps its page to the new components, then deletes the old ones it no longer uses, and the old token names with them. Posters stay `<Poster>` passed in as `poster`.

**Unit 3 (done):** `/` is `components/films/FilmsScreen` in the new `ui/AppFrame` (lockup, search, nav, theme switch, footer). Old pages keep the old `Shell`, which now loads the old stylesheets itself; each screen unit moves its page to AppFrame and deletes what it replaces. Desktop layout from 1200 px (D-86). Budget 215 / 165 JS for the build (D-87); re-measure after unit 12. Test IDs: the nav keeps `tab.<id>`. Gotcha: any `npm run build` in the evening (review agents run one) breaks the cinema test; rebuild with the fixed clock before the gate.

**Unit 4 (done, D-88):** `/film/[slug]` is `components/film/FilmScreen` (hero, details, times by area) with `ShowingSheet`; logic in `lib/data/filmPage.ts`, words in `lib/wording/filmPage.ts`. AppFrame takes `bar` (Figma's phone/iPad top bar: back, title, share). Format and area chips are gone from the film page (Figma; flagged to Chime against D-50). "Keep a countdown" stores `ls.countdowns` (`useCountdowns`, `countdownStart` in `lib/saved.ts`): **unit 9 must show them on Starting soon**, the sheet promises it. SearchBar's Enter sends to `/?q=` until unit 5 builds search. The old `components/Showing.tsx` sheet still serves the cinema and soon pages until units 8 and 9. Film pages 214.2 of 215 KB.

**Unit 5 (done, D-89):** focusing the search bar opens `components/search/SearchOverlay` (phone full screen, iPad/desktop panel); `CitySheet` opens from "Lagos ⌄" in the bar and the Films title (`OpenCity` context in AppFrame). Both load in their own chunk at idle; don't put them behind Suspense (its reveal timer stalls under the e2e frozen clock). Search reads `/data/search.json` (route in `app/data/`). Abuja is "being added" everywhere until unit 13. Budget now 217 KB (D-90): film pages 215.7. Turbopack ships a lazy component's CSS module with the page's first stylesheet, so lazy loading saves JS only. After unit 12, set the limit from measured pages; no more raises (Chime).

**Unit 6 (done, D-91):** `/cinemas` is `components/cinemas/CinemasScreen` (hero, Pickers, CinemaRow); logic in `lib/data/cinemas.ts`, words in `lib/wording/cinemas.ts`. The tab no longer redirects to `/area/<saved>`: the kept area leads the page ("In Lekki", "Next to Lekki", "Elsewhere in Lagos"), and the Area picker keeps a new one in place (`rememberArea` now in `lib/area.ts`). `Sheet` takes `picker` (a ref to the button): Figma's picker sheet, no close button, 640 wide on iPad, a popover over the picker on desktop. `AppFrame` lost `areas` and takes `footer` (the page's own footer lines). Old `CinemasBoard`/`Pickers`/`Filters` still serve `/area/[slug]` (unit 7) and `CinemaRow` serves `/yours` (unit 10); old tests for them now point at `/area/lekki`. **Budget is at the edge:** Turbopack merges this page's picker and row styles into the stylesheet Films and the film pages share (film pages 216.9 of 217). Open for Chime (D-91): no "Use my location" until cinemas have coordinates; no "All of Lagos" in the area sheet (Figma), so a kept area can't be cleared here.

**Unit 7 (done, D-92):** `/area/[slug]` is `components/area/AreaScreen` (AreaHero, CinemaCard, NextAreaCard); logic `lib/data/areaPage.ts`, words `lib/wording/areaPage.ts`. Kept cinemas first (only after the browser reads `ls.cinemas`), the area's others with their next three times, then a card per neighbouring area; quiet state once nothing more starts there today. The page carries only its own and its neighbours' showings; the showing sheet loads on first tap (budget: area 214.7, film pages 216.3, Films 216.6 of 217). A long area name gets its own line, decided from `components/area/nameWidth.ts` (Urbanist Light advances): **unit 13 must check Abuja's names**, "Central Business District" is 10 em and won't fit a phone line as it stands. **Unit 8 must** give the cinema page Figma's keep heart and delete `components/KeepButton.tsx` (the bridge on the old page) and the old `CinemaRow` once Your cinemas moves (unit 10). Open for Chime: D-92 (a)–(i). Gotcha: under the Pixel 7 device `innerWidth` grows to fit too-wide content, so a sideways-scroll check must compare `scrollWidth` with `document.documentElement.clientWidth`; older specs still use `innerWidth`.

**Unit 8 (done, D-93, D-94):** `/cinema/[id]` is `components/cinema/CinemaScreen` (+ FilmRow); logic `lib/data/cinemaPage.ts`, words `lib/wording/cinemaPage.ts`. `ui/Toast` is shared (Your cinemas, unit 10, can reuse it). `Notice` draws day-old data as Figma's banner with the `alert` icon. `film/useLazySheet` is how Film, Area and Cinema open the showing sheet (first tap; `#s=` links). **Graph CSS chunking (D-94)** means each page carries mostly its own styles now; budget on 16 Nov: Films 214.6, film pages 213.4, area 212.7, cinema 211.2. The old `components/Showing.tsx` panel now serves only `/soon`, and old `Cards.tsx` only `/soon` and `/yours` (units 9 and 10 delete them; showing.spec.ts's old-panel tests go with the panel). D-93 (a)–(j) confirmed by Chime (D-95).


**Unit 9 (done, D-96):** `/soon` is `components/soon/SoonScreen` (SoonHero, SoonParts: AreaChips, LaterRow, LaterList, QuietRows); logic `lib/data/soonPage.ts`, words `lib/wording/soon.ts`. Kept countdowns (`ls.countdowns`) lead the page as "Your countdowns". ShowingCard has `onOpen` and `oneLine` (Figma's 405 card on this screen). The old `Showing.tsx` panel, `Share.tsx` and `SoonBoard.tsx` are gone; `/yours` is the last page on the old Shell (old `Cards.tsx` now only Banner and sourceLine, `Filters.tsx` only the AreaInfo type): **unit 10 deletes Shell, Search, Tabs, Cards, Filters, CinemaRow, Icons and the old stylesheets**, and nav.spec's two old-search tests (now on /yours) go with them. Open for Chime: D-96 (a)–(k). Budget: Starting soon 214.7 of 217.


**Unit 10 (done, D-97):** `/yours` is `components/yours/YoursScreen` (CinemaFolder per saved cinema, the dashed add card, None saved); logic `lib/data/yours.ts`, words `lib/wording/yours.ts`. **Every page is on Figma's frame now:** the old Shell, Search, Tabs, Logo, Icons, Cards, Filters, CinemaRow, YoursBoard and `sinima.css`/`cinemas.css` are deleted, the old token names with them (only `--color-focus` and `--color-stale` remain, no Figma token yet). `Poster` draws the TMDB image only (callers use `NoPoster` without one). `Button` with an href inside the site opens it in place (it used to open every link in a new tab). CinemaFolder takes `line` and hides a zero count. The D-57 logo line is `LogoNote` in AppFrame. Below 360 px the tab bar is tighter (D-97 i). Open for Chime: D-97 (a)–(j), and the desktop header ends at the content edge (1340) where Figma's navbar runs to 1372 (Figma's navbar overflows its own padding; unchanged since unit 3). Known gap: the tab bar's count includes saved ids no longer in the data.


**Unit 11 (done, D-99):** `/about` (sources' real status from data/sources.json), the 404 (`app/not-found.tsx`, **loaded lazily: a plain not-found added 20 KB to every page**), offline (`public/sw.js`, `lib/offline.ts`; `PageNotice` draws Figma's offline banner with the Sample or old-times note still under it, rules 2 and 8). The worker: pages and data network first with the saved copy as fallback (an unsaved city page falls back to that city's Films, then `/`); hashed build files and up to 120 TMDB posters (fetched with CORS) saved first; `/`, `/lagos`, `/abuja` saved at install; a page asks to be saved with the build files it loaded. Cache version `v2` (bump it when page paths change). The saved time is per page (`ls.savedAt`). Every footer links to About. Open for Chime: D-99 (a)–(j).


**Unit 13 (done before 12, D-100):** every city page is under `src/app/[city]/` (Lagos only); Abuja's four tabs are `src/app/abuja/…` and say its cinemas are being added (no Abuja data yet, rule 8). **Write site links as "/cinemas"**: `components/ui/CityLink`'s `Link` and `useCityRouter` put the page's city in front (`lib/city.ts` `cityPath`). Old paths forward (`components/city/Forward`), keeping `?` and `#s=`. The city sheet picks either city and opens the same tab there; the search bar follows the page's city; search results link to their own city. Abuja's tabs are their own routes so Lagos pages don't carry their code (it put three pages over budget). Open for Chime: D-100 (a)–(d).


**Unit 12 (done, D-101):** `/` is `components/where/WhereScreen`; a script in `app/page.tsx` opens a kept city (`ls.city`) before the page is drawn. `lib/location.ts` picks the city from the phone's position (80 km Lagos, 100 km Abuja; never kept or sent). Only the latest ask counts and a tapped card wins; no answer in 15 s offers Lagos; a kept city is never asked. The film stickers load lazily (the hidden ones had put `/` at 256 KB). Open for Chime: D-101 (a)–(f).

**How to build each unit:**
- Read the frame in Figma (file `2WxAK7rxGC6t4Wkd5IQ6p2`; Design System page `155:1349`, Design screens `143:1349`) with `use_figma`; works without the desktop app. Component build notes are in each Doc frame (Actions `167:60`, Inputs `167:64`, Navigation `167:68`, Cards `167:72`, Status `167:76`, Overlays `167:80`, Stickers `167:84`, Layout `158:260`, Icons `158:162`: Lucide, inline SVG).
- Layout: iPhone 390 (16 margin, 12 gutter, 2 columns), iPad 834 (32 / 16, 3–4 columns), desktop 1440 (content 1240, 100 margin, 20 gutter, 5 columns).
- Motion: CSS and the Web Animations API only (no new dependency, D-02). Name a purpose; ease-out to enter; under 300 ms except sheets (`--dur-sheet` 450 ms, `--ease-drawer`); transform and opacity; reduced motion = gentler.
- Check: screenshots at 390, 834 and 1440 against the Figma frame (proof:screen-judge), break-ui worst cases, proof:verifier, `/code-review medium --fix`, then commit.

**Gotchas:**
- The proof gate runs Playwright with `CI=true`, which serves `out/` as built. If `out/` was built with today's real clock in the evening, a sample-data test fails (Genesis Purple has too few times). Rebuild first: `node scripts/refresh.ts --fixtures --now $(TZ=Africa/Lagos date +%Y-%m-%d)T07:00:00Z && npx next build`. Proposed (not done, Chime didn't answer): the same fixed clock for the CI build.
- Page budget (16 Nov, after unit 12, `npm run budget`): Lagos Starting soon 217.0, Films 216.9, Cinemas 215.6, area 214.7, film 214.5, cinema 213.0, Your cinemas 210.8, About 200.4, `/` 200.4, 404 203.4, Abuja 198.5 of 217. Anything imported into a route rides on every page of that route (unit 13's Abuja screen, unit 11's 404 in the root boundary): load it lazily or give it its own route. An `<img>` without `loading="lazy"` is preloaded and counted, even when hidden.
- Paths: every city page is `/lagos/…`; tests use those. Write site links as "/cinemas" through `components/ui/CityLink`, never `next/link` directly.
- The gate fails with "port 4173 is already used" while a review agent runs Playwright: wait for it, don't kill it.
- Don't run a shell command in the same call as `git commit`: the proof gate refuses it (it checks files before the command runs).
- Next's client navigation stalls under a frozen e2e clock in some flows; a test that only needs the words can use the real clock (yours-screen.spec's None saved test).
- Memory: close Figma desktop and Dia before runs; Brave stays open (Chime uses it).

## Earlier: data sources, Abuja, popularity (15 Nov 2026)

### Data sources changed, read each cinema directly

- **D-76 / D-77:** each cinema is read from its own site; Lagocine only for cinemas not yet cleared (Filmhouse's 7 for the long run, since CINEsync answers our bot with 403). Rule: read what a visitor sees (headless browser OK), never use private back ends, disguise the bot or work around a block. CLAUDE.md rule 6 rewritten.
- **15 Nov findings** (all in `data/sources.json`): every independent has a public page (Reach for Ozone and Sky, Veezi for Filmworld, own sites for Viva, Grand, THC, Magnificent, Blue Pictures); `data/cinemas.json` fixed. Cleared: Genesis, Silverbird (Veezi). Headless browser worked on Reach (19 times); Filmhouse got "Access Denied 403 · CINEsync". Lagocine now sells tickets.
- **D-78:** terms read and the browser route tested: all 14 non-Filmhouse Lagos cinemas cleared. Each leaves Lagocine's list when its reader is built.
- **Done after that:** Filmhouse, FilmOne and CINEsync drafts in `docs/OUTREACH.md` §4 (voice score 100/100; the pre-flight's 4 job-application rules don't apply). Abuja audited (D-79): Silverbird SEC and Jabi (Veezi), Genesis Ceddi Plaza, Nova Lugbe (headless browser) readable; The Jays no times; Banex unconfirmed. Doomsday opens in Nigeria Fri 18 Dec (D-80, O-14 closed).
- **D-81:** popularity checked. Abuja's top cinema is Silverbird Jabi Lake Mall, then Genesis Ceddi Plaza; all box-office cinemas are covered. Nova Cinemas Sangotedo (Lagos) was missing and is added (22 cinemas; logo added); Viva Lekki shows no times and stays out. Viva, Nova, Ozone and Sky share the Reach platform (`?cinemaId=`).
- **Next:** Chime sends §4 and confirms the Abuja areas; update "21" to "22" in Figma; then week 2 (city layer, build the approved screens), with the readers in week 3. Probe script: scratchpad `probe.cjs` (Playwright, named UA, images blocked); memory sat at 83 to 85%, so one page at a time.

## Earlier: review round 4 done (15 Nov 2026)

- **404 (D-75):** the torn ticket ("40" | "4"), component *404 torn ticket* `231:8914` on Design System row 13.1, placed on 404 iPhone, iPad and desktop. Admit one component deleted; the review section is on Archive.
- Still open from earlier rounds: none. Next: Chime keeps reviewing the screens, then the week 1 gate (approve all screens), O-16, Abuja research, O-14.

## Earlier: review round 3 (15 Nov 2026)

- **Drink (D-74), done:** *Drink sticker* component `226:80` (Design System, 13.1) replaced Admit one in all 24 Films titles and the 6 Where are you watching? screens (iPad, desktop). Admit one component renamed "retired". PNG, licence and `diecut.py` in `docs/design/stickers/`.
- **404 (D-74), waiting:** *Review · 404 illustration* `225:9281`, right of Films: Now (Admit one), 1 torn ticket, 2 ticket as the zero, 3 on the big screen; close-ups under each screen. Built from the brand ticket path (SVG, `createNodeFromSvg`), booleans for the torn halves. When picked: make it a component, place it on 404 iPhone, iPad and desktop, delete the retired Admit one component.
- **Gotchas:** `clone()` of a node inside a frame came back with page-relative coordinates once grouped, so build fresh nodes instead of cloning when grouping; a mask must be the bottom layer of its group (`insertChild(0, mask)`); SVG paths with negative coordinates get cropped by the viewBox, so translate to 0,0 first.

## Earlier: review round 2 (15 Nov 2026)

- **Cinemas title (D-73), done in the design:** centred; two logo stickers left (Filmhouse, Genesis), two right (EbonyLife, Silverbird); "21 of them!" below. Phone two lines like Films, iPad and desktop one line. Default and Area picker open, all sizes. Old review section is on Archive.
- **Admit one (D-73), waiting:** options on *Review · Replace Admit one* `225:9281`, right of Films. Films title: A ticket without words, B ticket, C drink, D projector, E film strip. 404: F magnifier, G torch, H ghost. Art is Fluent Emoji 3D (MIT) with a white border made by `diecut.py` (scratchpad, PIL: alpha MaxFilter ≈4.5% of width, 9% padding). Once picked: replace on every Films-title screen (Ticket sticker frame), Where are you watching? iPad and desktop, and 404; credit Fluent on About.
- Countdown badge: Chime is happy with the ring vs pill split.

## Earlier: screen review round 1 (15 Nov 2026)

Chime started reviewing the D-71 screens. Everything asked is done in Figma and recorded as **D-72**.

| Asked | Done |
|---|---|
| Remove the "read from Lagocine" lines | 153 lines removed from every screen. Old times still say so ("Some times are from yesterday…", "3 films · times from yesterday"); Lagocine stays credited on About. CLAUDE.md rule 2, PRD, SPEC and PLAN updated |
| Shadows never clipped | 378 containers unclipped; edge stickers moved in; tab bar 34 px from the bottom with shadow 0 8 24; iPad search panel inset. Re-measured: only sheets that meet the screen edge over the backdrop still touch it |
| Day toggle on iPad | Was a 40 px track cutting 38 px pills, unequal halves. Now 46 px, equal halves, everywhere. Also found: Film page (iPhone) toggle was hidden by its heading; Cinema page "Tomorrow · Sat 14" spilled. Both fixed |
| Chip rows clip harshly | Rows that scroll fade over the last 48 px (Starting soon areas, Cinemas pickers on phone); rule on the Chip component |
| City dropdown flow | Already existed: Search and city, row 1 (City sheet). Row label now says it opens from "Lagos ⌄" in the title |
| Centred Cinemas title | Option only, section **Review · Cinemas title centred** `219:8741`, right of Cinemas. Not in the design until Chime picks |
| Admit One, countdown badge | Answered in chat, no change |

Also fixed: iPad Cinemas logos overlapped "Lagos"; "Genesis Deluxe Purple Mall" was cut mid-letter on Starting soon cards (now ellipsis).

**Open for Chime:** pick left or centred Cinemas title; keep reviewing the other sections. Risk to flag: D-33 promised Lagocine "full credit"; it is now only on About. A one-line footer credit would cover it if Lagocine asks.

**Gotcha:** instance sublayers of Segmented control would not resize or hug (FIXED override stuck, min-size can't be overridden), so the six Cinema page toggles were detached to frames.

## Earlier: every screen designed for review (15 Nov 2026)

**What Chime asked:** "design the rest of the screen and organize it… think through each decision… study the site map well." Done and recorded as **D-71**. Chime will review and send corrections; nothing else is planned until then.

**Where to look:** Figma file https://www.figma.com/design/2WxAK7rxGC6t4Wkd5IQ6p2/Sinima, page **Design screens**. Ten sections, top to bottom. Each has a navy header bar; under it, one row per state with **iPhone 390 · iPad 834 · desktop 1440** side by side. Every screen has the browser mockup on top; iPhone and iPad frames have radius 40, desktop is square. Phone and iPad pop-ups are sheets from the bottom; on desktop they are centred dialogs, or a popover for the area picker.

### The screens

The clock is **Fri 13 Nov 17:30 Lagos** unless the row says otherwise. Every number, time, address and credits answer comes from `data/showtimes.json`, `data/cinemas.json` and `data/sources.json`. Exception: the Abuja sample, see "Not from the data" below.

| Section (Figma id) | Rows | What is on them |
|---|---|---|
| Where are you watching? `172:519` | Asking · Found Abuja · Elsewhere → Lagos | Unchanged from D-70; clocks set to 17:30 to match the rest |
| Films `175:3480` | Default · IMAX chosen · Nothing more today (23:50) · Abuja | 16 films in the next 2 hours; "Later tonight" 4 films. IMAX: Ramayana only, next 18:00 at 2 cinemas, with a note that 13 cinemas don't say their format. Empty: last showing 23:40, tomorrow 30 films from 10:00 |
| Film `185:3558` | Spider-Man default · Ramayana, Stay or Go not known · Showing sheet / dialog · Started showing (18:05) | Spider-Man: "Stay: scene after the credits · TMDB"; Grand Lekki 18:00 and 20:40, Magnificent 18:00. Ramayana: 16 cinemas grouped by area (Lekki = your area, then Victoria Island and Sangotedo as "next to Lekki", then the rest), "Credits scene: not known yet". Sheet: 18:00 Filmhouse Circle Mall IMAX: Book on Filmhouse's site, Add to calendar (18:00 to 21:21, alert 30 min before), Keep a countdown, Share this showing. Started: no Book; next times nearby (18:15 Oniru, 19:00 Ikota, 22:00 Circle Mall IMAX) |
| Search and city `192:7519` | City sheet · Typing "Sp" (Lagos) · Both cities "Ramayana" · No match "Avengers" | City sheet: Lagos (21 cinemas) and Abuja (sample). Search: field, scope chips Both cities / Lagos / Abuja, results grouped by city. Desktop and iPad: a panel under the header search bar |
| Cinemas `200:6415` | Default · Area picker open | 21 cinemas: In Lekki (6), Next to Lekki (VI + Sangotedo, with Silverbird Galleria as "Times not available yet"), Elsewhere (soonest first). Pickers: Area, Day, Format. The area picker has "Use my location (stays on this phone)" and 12 areas with counts |
| Area `200:6420` | Lekki · Lagos Island, nothing left tonight (19:30) | Lekki: your saved cinema (Filmhouse Lekki IMAX), the other 5 with their next 3 showings, then Victoria Island and Sangotedo with "Show all". Lagos Island: Blue Pictures' last showing began at 19:00; Yaba 19:45, Surulere 19:50 and VI 21:15 next door |
| Cinema `202:7192` | Default · Saved (toast) · Times a day old (Sat 14 Nov) | Filmhouse Lekki IMAX, address, Save, Book on Filmhouse's site, freshness. Films: Street Fighter 19:00, 21:30 (Stay a little: scene during the credits); Ramayana 19:10 IMAX; Clayface 19:15, 21:30; Agbara Nla "Started earlier today at 14:00 and 16:50". Stale: banner, "Times from yesterday", freshness "…yesterday at 23:05 · check with the cinema" |
| Starting soon `205:8598` | Lekki · Nothing in 2 hours (22:50) | 10 equal-height cards (18:00 to 19:15), Later tonight rows (14 until 22:45, shows 6 + "Show 8 more"). Empty: one showing left in Lagos (23:40 The Perfect Spec, Filmworld Idimu); tomorrow Lekki starts 10:00 |
| Your cinemas `210:9891` | 4 saved · None saved | Folders soonest first: Ozone Yaba 17:35, EbonyLife 17:40, Genesis Maryland 18:35, Filmhouse Lekki IMAX 19:00, each with "N tonight" and films actually on there tonight. Empty: logo stickers, how to save, Browse cinemas |
| About, 404 and Offline `210:9896` | About · 404 · Offline | About: how it works (3 steps), sources table with real status (Lagocine 20 and Filmhouse 7: permission asked 11 Nov; Genesis 3, Silverbird Veezi 2, EbonyLife 1: not used yet), Abuja note, TMDB notice, logos and removal via GitHub. 404: Admit-one sticker, "We can't find that page". Offline: Films with a navy banner "You're offline… saved at 17:05, 25 min ago. Booking needs a connection." |

### Mistakes in earlier screens, now fixed

- **Ramayana's credits:** "Stay: scene after the credits · TMDB" → **"Credits scene: not known yet"**. The data has no TMDB answer for it; Spider-Man (after) and Street Fighter (during) are the only confirmed ones.
- **Ramayana's cinemas:** 4 → **16 cinemas** (12 still showing it after 17:30). The data lists it under two ids (`ramayana`, `ramayana-rise-of-a-legend`) that the app already merges (D-54 b). This also means **EbonyLife does show it**; the note in the old summary saying it didn't was wrong.
- **Films:** "21 films still to start today" → "16 films start in the next 2 hours"; "Later today · 8 films" → "Later tonight · 4 films" (the app's `laterName` rule from 17:00); Whalefall (19:30, inside the 2-hour window) moved into Now showing; on iPhone, Spider-Man and Other Mommy cards added.
- **Tomorrow's films:** 31 → 30, because of the merged Ramayana. **Last showing:** 23:15 → 23:40.
- **Formats:** "4D" → "MX4D". **Cinema name:** "Filmhouse IMAX Lekki" → "Filmhouse Lekki IMAX". **EbonyLife's area:** Victoria Island, not Lekki.
- **Cinema folder component:** posters and next times now match each cinema's films that night. Genesis is now "Genesis Deluxe Maryland Mall"; EbonyLife's count is "7 tonight".
- **Status bar clocks** (9:41 → 17:30, 18:05, 19:30, 22:50, 23:50 to match each state) and the desktop tab titles per page.

### Calls Claude made: check these first

1. **City sheet:** only Lagos and Abuja. "Both cities" is a search scope only, because browsing pages show one city (sitemap §05).
2. **Started showings:** a showing that has started **drops out of Starting soon** (CLAUDE.md rule 4). Sitemap draft 3 instead lists "started showings with no booking" on Starting soon. Chime to pick. On the Film page and its sheet, started times show struck through with "Started 5 min ago", no Book, and the next times nearby.
3. **Film page:** the top-right button is **Share**, not a heart. Only cinemas are saved.
4. **Film and Cinema pages:**
   - They list times still to come.
   - Earlier times collapse into one "Started earlier today" line.
   - A time within the next hour is highlighted blue with "in 30 min".
5. **Area order on the Film page:** your area first, then the areas next to it, then the rest by next time. iPad and desktop pair single-cinema areas side by side.
6. **Starting soon chips:** Lekki, Victoria Island, Sangotedo (its neighbours), All Lagos.
7. **Desktop About:** the Films tab stays highlighted. The desktop nav component has no "nothing selected" variant; add one if wanted.
8. **Booking-type tags** ("Tickets at the cinema") were left out: a missing booking site in the data doesn't prove there's none.
9. **Freshness wording:** screens show what live data would say ("From Lagocine, which read Filmhouse's site 2 hours ago"), with the Sample data note on top. The real fixtures date from 11 Nov.
10. **Address only where the data has one:** Filmhouse Lekki IMAX, EbonyLife, Ozone (E-Centre, Yaba) and Filmhouse Surulere (Leisure Mall) show an address; the rest show none (rule 8).

### Not from the data (flag in review)

- **Abuja is illustrative sample content:** Films · Abuja (6 films, next 18:20 etc.), the Abuja search result (2 cinemas, next 18:20) and the city sheet line. It is labelled "Sample" on screen. Abuja research hasn't started (week 1 items in PLAN).
- **Invented but plausible:** the Offline banner's times (saved 17:05, 25 min ago) and the Saved toast text.

### Design System changes

- **New: Time chip** `179:2000` (section 11.3b). Variants: Default, Soonest, Started; 44 px tall. Properties: Time, Note, Show note.
- **Showing card:** the poster area now fills the card width (phone 173, iPad 182, desktop 193).
- **Cinema folder:** variants corrected (above).

### Other moves

- The old iPhone screens with the wrong data are on the **Archive** page, section "Superseded 15 Nov · iPhone": City sheet, Search both cities, Starting soon, Film, Film sheet, Your cinemas.
- The empty iPad and Desktop per-device sections were deleted.

### How it was checked

- Numbers were computed with scripts over the data at each state's clock, using the same rules as `src/lib/data/select.ts`: next 2 hours inclusive, a showing drops out at its start time, "Later tonight" from 17:00.
- Wording was matched to `src/lib/wording/` and `src/lib/time/countdown.ts`.
- Every flow was screenshotted at all three sizes. Fixed along the way: clipped titles (now one line with an ellipsis), lists that didn't wrap, solid-black scrims and buttons, overlapping stickers, and sections overlapping after rows grew.

**Not checked:**
- No real phone.
- Dark mode is not designed.
- The iPad overlay frames hide the tab bar under the sheet, by design.
- `docs/features.json` was not touched (design only).

### Gotchas for the next Figma session

- **Paint opacity:** `setBoundVariableForPaint` drops the paint's opacity. Use layer opacity for scrims.
- **Variable colour:** pass the variable's resolved colour as the base colour, or the fill can render black.
- **Re-apply fills:** detached Option rows and Button Secondary instances need their fills re-applied from the main component.
- **Mixed-font text:** load each font from `getStyledTextSegments` before editing.
- **Wrap layouts:** they need a fixed or filled width on the parent, or they won't wrap.
- **Atomic scripts:** a failed `use_figma` script changes nothing, so it can be retried.

### Next

1. Chime reviews and sends corrections. Fix them and record each in DECISIONS.
2. Chime approves the screens: the week 1 gate in PLAN.
3. Still open:
   - Chime decides the two-city proposals and O-16 (one address per city).
   - Abuja research.
   - O-14 (Nigeria's Doomsday date).

## Earlier: designing flow by flow (15 Nov 2026)

Flow 1 **Where are you watching?** is done at iPhone, iPad and desktop: section `172:519` at the top of Design screens, one row per state (D-70). Every screen has the browser mockup on top (components `173:82` iPhone, `173:104` iPad, `173:140` desktop, in "Mockup · Browser chrome" on the Design System page); iPhone and iPad frames have radius 40. The old per-device sections (iPhone `166:530`, iPad `166:543`, Desktop `166:546`) hold the not-yet-redone flows; each flow moves into its own row-per-screen section as it is designed. Next flow per the sitemap: Films (then Film + sheet, Search and city, Cinemas, Area, Cinema, Starting soon, Your cinemas, About/404/Offline).

## Earlier: sitemap draft 3 waiting for approval (15 Nov 2026)

`docs/design/structure/Sinima - Sitemap (draft 3).pdf` (source `sitemap-v3.html`, rendered with Playwright; Urbanist and the Sinima tokens). Waiting for Chime's approval; nothing else changes until then (D-69). After approval: design every screen on its page 7 with **one row per screen: iPhone, iPad, desktop side by side, rows going down** (replaces the per-device sections).

## Earlier: file organised like Odin (15 Nov 2026)

D-68: pages Cover · Design screens · Design System · Archive, then dividers and the references. Cover thumbnail frame `166:394` is the file thumbnail (the plugin API can't set it; Figma already showed "Restore default thumbnail" for it, and the file tile shows it). Design screens: sections iPhone `166:530`, iPad `166:543`, Desktop `166:546`, each flow under a navy header bar, screens named "Flow - State - Device". Design System: guideline frame `168:60` at x 0, then Doc · 1 Colour … 13 Stickers in a row. Next: iPad and desktop versions of Entry, Search and city, Starting soon, Film (+ dialog) and Your cinemas, placed in their device sections under the same flow headers.

## Earlier: design system and design screens (15 Nov 2026)

Figma is organised: **Design screens** (was Round 10) and **Design System** first, then dividers: Logo Options | UI8 kits | Previous · PamPam/Posh/Phantom/Sweatpals | Archive. The Design System page holds the tokens (variables in Sinima · Primitives, Tokens, Size, with CSS names), text styles, effect styles, colour styles, and the components with build notes (D-66). Title is **What's on in Lagos** with the city tappable; first visit asks for location as the site opens; Lagos or Abuja is picked, anything else falls back to Lagos (D-65; rule 11 updated). Your cinemas folders show the chain logo sticker (D-67). Screens done: iPhone (Films, Starting soon, Film + sheet, Your cinemas, Entry 1 to 3, Phantom-style), iPad (Films · iPad `164:218`), desktop (Films). **Next:** iPad and desktop for Starting soon, Film and its sheet (desktop: centred dialog), Your cinemas and Entry; a no-poster variant for the Film card component; then Chime approves and the build starts (week 2). Gotcha: the use_figma screenshot often draws image fills inside instances or under background blur as one repeated poster; Figma itself is right (checked in Brave twice).

## Earlier: scope change (15 Nov 2026), read first

**D-62:** Sinima launches for **Lagos and Abuja**, on **X with a motion-graphics explainer video**, on **Tue 15 Dec 2026** (backup Wed 16), 2–3 days before Avengers: Doomsday opens (worldwide 18 Dec; Nigeria to confirm, O-14). `PLAN.md` is restructured into four weeks plus launch; PRD and CLAUDE.md updated. **D-63:** Round 10 (Ghost + Keepsy) is the working design; Ghost and Keepsy are the style reference for all design. Next in the plan (week 1): Chime approves Round 10 (or asks for more), the city picker, Abuja research (cinemas, sources, areas), and the open questions O-14 to O-16.

## Earlier: logo rework in Figma, with four UI8 brand kits (Sun 15 Nov 2026)

Chime is rebuilding every design in Figma first (https://www.figma.com/design/2WxAK7rxGC6t4Wkd5IQ6p2/Sinima), starting with the logo. Nothing in the app changed; the last app commit is still `63654cd`.

- **Main logo (Chime's pick):** "Frame 1" at the top of the **Logo Options** page: a tilted purple ticket with two eyes and a dashed tear line, wordmark "Sinima" in Manrope Bold. Not yet in `DECISIONS.md` or the app; ask before recording it.
- **Logo Options page** also holds every earlier logo, redrawn as editable vectors in six round frames (art.html, logos.html, identity.html, logos2.html, refine.html, ticket.html, plus Ticket S as the app shows it now). Mascots are PNG image fills.
- **UI8 brand kits** (board: `docs/design/reference-board/ui8-brand-kits/index.html`, same features as the Mobbin boards; excluded from git in `.git/info/exclude`). Chime chose Radesk, Optima, Digcy and Pulse Padel. Each has its own page after Logo Options:
  - **UI8 kit · Radesk:** Dark and Light sections (37 frames each) and a Components section; all 416 instances relinked to the local components.
  - **UI8 kit · Optima:** Brand Book (43 slides) and Style Guide sections; 39 instances relinked. Two text layers use General Sans, which is not installed.
  - **UI8 kit · Digcy:** 34 slides plus the Footer component; its 4 colour variables copied into the file. The phone mockup slide still uses Apple's iOS kit library (88 variables, 33 instances), which was external in the kit too.
  - **UI8 kit · Pulse Padel logos:** the 13 SVG logos only (the 1.2 GB guideline file was not downloaded).
- **Files:** `~/Downloads/UI8 for Sinima/` (outside the repo). UI8's licence forbids redistributing the files, so never commit them to the public repo. The imported drafts in the GenAI-Labs workspace (Radesk, Optima, Brand Guideline Presentation Kit) are no longer needed by Sinima and can be deleted.
- **How the kits got in:** the Figma MCP cannot import `.fig`; Chime dragged them into Figma in Brave, then Claude copied each page there with Claude in Chrome (⌘A, ⌘C, paste into Sinima) and tidied and relinked with `use_figma`. When a paste brings unpublished variables, click "Copy variables into this file" at once; the toast closes within seconds.
- **Six logo kits built (Logo Options page, under the main logo):** Chime's shortlist is Ticket face (the main pick), Screen face (round 2 #2), 3D glasses (#13), Peeking (#14), Ticket S and Front row (round 4). Each is a row of 7 slides in the UI8 kits' order: concept, construction on a 4-unit grid, lockups, clear space and minimum size, colour, misuse, app icon. Round 1 was deleted at Chime's request; rounds 2 to 6 are no longer on this page (Chime moved them, probably to Archive).
  - Marks are redrawn from exact geometry in `docs/design/logo/refined/marks.mjs` (one place per mark: sizes, radii, guides, clear-space unit, colours). `gen.mjs <0-6> [rowY]` writes the Figma script for one kit; `preview.mjs` renders all marks to HTML for a quick look.
  - Wordmark in every kit: Manrope Bold, −2 % tracking (from Chime's main logo). Each kit keeps the colours it was picked in; the overall colour choice is still open.
  - Figma gotchas met: SVG dash patterns repeat (draw arcs instead); `figma.flatten` merges colours (group the imported SVG instead); exported SVGs carry clip masks, and Peeking's is a luminance mask, so keep mask fills and set `maskType = "ALPHA"` before restyling.
- **Slides 8–12, "In use", added to every kit** (Chime asked for Radesk's section 5): browser, macOS, iOS, X and Instagram. Each is a copy of Radesk's own mockup with our mark swapped in, Radesk purple turned into the kit's brand colour (banners) or icon colour (icons, profile pictures, favicons), and real copy ("Clayface starts in 15 min at Filmhouse Lekki"). Each kit has two components to the right of its row: "on icon" and "one colour". Builder: `docs/design/logo/refined/inuse-builder.js` with data from `gen-inuse.mjs`.
  - Radesk gotchas: its icons hide the coloured logo and show a white overlay (a group "LOGO MARK - UNICOLOR" whose instance is a mask); swapping keeps Radesk's overrides, so call `resetOverrides()`, restore `isMask`, then show our coloured instance and hide the overlay. Its logo component is a 1024 box with the mark in the middle two-thirds. Scaling the mockup rounds text but not spacing, so wrapped header rows and short labels need widening afterwards.
  - Audit after building: 30 in-use slides, no Radesk text, lorem ipsum, Radesk logos or Radesk purple left; every footer reads "n / 12".
- **Kit 1b · Ticket face, blue** (Chime asked for a blue Ticket face): row at y 1570, right under kit 1, all 12 slides; kits 2–6 moved down to y 2820. Same geometry, only the colours change: Cornflower `#5B8DEF` ticket, Navy `#0B1B3F` eyes and name, Ice `#EEF3FF` backgrounds, and the app's Screen blue `#2F5FB3` as the deep shade (dark backgrounds, icon gradient). Eyes on the ticket read 5.23:1 against the purple's 4.61:1; the name on Ice is 15.2:1. Profile pictures and favicons are navy, because the mark disappears on cornflower. `LOGOS[6]` in `marks.mjs`. Same audit passed.
- **Wordmark is now drawn, not typed** (Chime: in the UI8 kits the name is a vector shape, not a font). Built by `docs/design/logo/refined/wordmark-builder.js` from Manrope Bold's own outlines, read from Figma: letters re-spaced by hand (112 between stems, where the font sets 120–130; 80 from m to a), and the i's rebuilt from shapes. Three components in "Components · Wordmark" (x −1800, y 1300): **drawn** (Manrope's square dots), **eye dots** (the dots become 92 × 138 ovals, the 2:3 shape of the mark's eyes) and **eye dots, tilted** (an option, not used). The comparison slide "Wordmark · drawn, not typed" sits left of kit 1 (x −1800, y 320).
  - Every kit's slides 1–7 were rebuilt by `gen.mjs` (now `node gen.mjs 0,6,1 > kits.js`: it rebuilds those slides in place in the existing rows; slides 8–12 untouched). Lockups use a wordmark instance sized so its cap height matches Manrope at the old size. Eye dots for the marks with eyes (Ticket face, its blue version, Screen face, Peeking: `wordmark: "eyes"` in `marks.mjs`); drawn for 3D glasses, Ticket S and Front row.
  - Fixes that used to live only in Figma are now in `gen.mjs`: misuse copies are groups, not flattened; masks set to alpha; the outline example skips masks; light swatches get a hairline. New: Peeking's busy-background example sits on its dark tile colour (it was white on white).
  - Audit: 7 rows × 12 slides, 13 wordmark instances per row, no Manrope text left except the Unsplash credit inside Radesk's Instagram mockup. Chime's own "Frame 1" still has typed Manrope; left alone.
- **Logo parked.** Next: Chime reviews the kits (purple and blue Ticket face side by side) and the wordmark (eye dots or plain), and narrows them down.
- **App look: new UI8 board** `docs/design/reference-board/ui8-app-styles/index.html` (git-excluded, opened in Dia). Chime finds PamPam, Posh, Phantom and Sweatpals generic and wants a playful, energetic (not childish) tone to suit the ticket face. Three parallel searches (cinema and events; playful styles in any category; local and lifestyle apps) ran about 195 UI8 searches and looked at about 175 kits; 18 kept in four sections: Loudest and most playful (Saucy, Quizpop, Eventmate, Lerno, Hopp), Lively and built like Sinima (Padle, Recipe AI, Gymmy, Eventra, Podify, Bonding), Borrow one idea (Keepsy, Numa, Tourly, Planny, Habitify), Near misses (Festra: our flow, generic look; Hotbite: our energy, a website). Nothing downloaded. Chime picks ten; then fetch those (ten of the day's 40 downloads), keep them out of the repo, and bring them into Figma.
  - **Outcome:** Chime picked only Keepsy and wants a CALM style like the Mobbin app Ahead (https://mobbin.com/apps/ahead-ios-5f6db6dd-13a1-4644-a51f-a58d600f3d7a/84466810-423a-44b1-9cec-2cc39d633bbf/screens): white and light lavender, hairline cards, one purple, pastel tints with tiny faces, rounded type, one simple mascot in the tab bar that speaks in callouts. Second board `docs/design/reference-board/ui8-calm/index.html` (git-excluded): Closest to Ahead (Miora, Hush, Hopp, Tentrem, Freud), One idea each (Moodly, Fluen AI, Conscio, Sleepyal, Design Monks), Characters and illustrations (Character Faces by Digcy, a free pack with a tilted rectangle with eyes; Freddy; Subtle Empty States; Funky Elements; Mind Shelter). Chime then asked for web designs too ("I just need something clean"); two web sections now lead the board: Clean web designs (Lifefit, Next.js 16 + Tailwind 4 like Sinima; Rounds; Eventverse; Ofative; Elyora) and Web layouts to borrow (Goliv, Calendr, Tickety, Magnolia, TripEasy, Astra, Retreat Ayana). Ghost (statsstudio crypto wallet, ghost-blob mascot app icon) added at Chime's request, first in Closest to Ahead. 28 items. **Chime picked Ghost and Keepsy.** Both .fig files downloaded to `~/Downloads/UI8 for Sinima/Ghost/` and `/Keepsy/` (2 of the day's 40 downloads; never commit them). Chime then asked for both in the Sinima file after all. Pages **UI8 kit · Ghost** (121:1349) and **UI8 kit · Keepsy** (121:1350), after Pulse Padel, filled by copy and paste from the imported drafts (Ghost `RiSam3MI0BFzxesg8I1I01`, Keepsy `py6sJAE4TamYjiSpSFvsaP`), one section per source page.
  - Ghost: Cover, Foundations, Assets (216 components), Screens (16 flows). 603 instances relinked to the local components; the rest (Badge, Spacer, Social icon...) come from an external library in the original too. 33 variables copied ("Primitive"); 921 bindings moved onto them. Semantic tokens such as text/primary are library-linked in the original as well.
  - Keepsy: Cover, Release Notes, Get Started, Design Area (47 screens), Style Guide, Icons (994 components), Component (144), Thank you (locked, as in the original; select it from the layers panel). 406 instances relinked; 943 colour bindings moved onto the copied 02-Tokens/01-Foundations variables. Left linked: the iOS keyboard and a few icons (library-linked in the original too) and 480 `.Swatch` style-guide swatches, whose main component is orphaned in the Keepsy file (on no page), so it cannot be copied. One invalid image was dropped from Keepsy's cover (its phones are blank in the original).
  - Gotchas: Select all skips locked layers; a failed copy makes the next paste repeat the last clipboard (a duplicate Component paste was removed); the "Copy variables into this file" toast vanishes fast, and a "Copy to Figma Slides" tip can appear instead (close it).
- **Round 10 · Ghost + Keepsy** (new Figma page `143:1349`, before PamPam). Chime commented on the finalists to mark the parts they like (read with get_comments): PamPam stickers around the title; Posh cards (one comment there, although Chime said Posh had none, so flag it); Phantom stats line, countdown pill and the Starting soon card; Sweatpals search bar, navbar and bottom nav. Style: Ghost's plainness, buttons and pop-up sheet; Keepsy's sticker structure. Logo: Ticket face, blue; type Urbanist plus Story Script for sticker labels.
  - Screens: Films · Phone `143:1350`, Starting soon · Phone `144:1356` (includes a started showing with no booking), Film · Phone `145:1369`, Film · Phone · Showing sheet `145:1435` (Book on the cinema's site / Add to calendar / Keep a countdown, plus a freshness line), Your cinemas · Phone `146:1351` (Keepsy folders), Films · Desktop `148:1352`; a notes card at x −700 lists what came from where.
  - **15 Nov, after Chime's review (D-63):** title is now "Films near you" (two cities); the PNG "Admit one" ticket is replaced by a vector ticket with a Keepsy die-cut, and every ticket-face sticker has a wider, even white border; countdown pills are centred on the poster (phone and desktop); Starting soon cards are all 405 px with the badge centred and the time pill at the bottom; new screen **Films · Phone · Phantom-style tab bar** `150:1457` (frosted pill, active tab as Ghost's blue button with label, icons only for the rest, a die-cut count sticker on Your cinemas); the original tab bar is kept. Desktop has no Phantom-style navbar yet.
  - **15 Nov, second pass (D-64):** the Phantom-style tab bar is now a component set `151:1442` (4 variants, max 336 px wide, small count sticker inside the bar, hidden on its own tab) swapped into Films, Starting soon, Your cinemas and the Phantom-style screen; desktop nav component `151:1629` in Films · Desktop. Title options board `152:1460` (y 4800): 1 "What's on in Lagos" (city tappable, proposed), 2 "Tonight at the cinema", 3 "Catch a film tonight", 4 "Next film in 12 min" (live). Two cities board `153:1460` (y 5440): A first visit picks the city, B the city chip in the search bar opens a Ghost sheet (Lagos, Abuja, Both cities), C search with Both cities groups results by city, D one address per city. Abuja rows are labelled sample. Waiting for Chime's picks.
  - Gotchas: the use_figma screenshot renders poster stickers under a BACKGROUND_BLUR panel as one repeated image; Figma itself renders them correctly (checked in Brave). A ticket-face sticker needs a white silhouette behind it, because stroking the face path also fattens the tear-line holes.

## Before: round 9, desktop, and the four finalists in Figma (Sat 14 Nov 2026)

Read this section first. The round 5 to 8 section below is background; where they disagree, this is right. Nothing in the app changed; the last app commit is still `63654cd` (D-61). All design work stays local and uncommitted, as before.

### Start here next time
1. **Check UI8.** Chime signed in to the UI8 MCP server (`https://mcp.ui8.net/mcp`, user scope) at the end of this session. `claude mcp get UI8` shows Connected, but the tools only load in a new session. First thing: confirm the UI8 tools are there and tell Chime what they can do. The budget is $0: use only free or already-owned material, never buy.
2. **The four finalists are in Figma:** https://www.figma.com/design/2WxAK7rxGC6t4Wkd5IQ6p2/Sinima. One page per variant (PamPam, Posh, Phantom, Sweatpals), each with a "Phone · 390" section and a "Desktop · 1440" section holding Films, Starting soon, Cinemas and Your cinemas: 32 screens. Ask Chime what comes next there.
3. **Offered, not done:** turn the repeated parts in Figma (poster card, countdown pill, cinema card, nav) into real components, so the file can be edited rather than only reviewed.
4. **Still open from before:** colour (about 10 palettes from Chime's 32 picks), the Starting soon time filter, posters for the 13 Nollywood films not on TMDB, the logo, dark mode for every variant, nothing seen on a real phone.

### What happened this session, in order
- **Round 8 answers:** Chime kept 5 of 8 (PamPam, Town, Posh, Phantom, Sweatpals); notes saved in `mockup/r6/notes-round8.json`. Chime said not to copy Sweatpals parts into the others this round: fix only what was flagged on the phone, then design desktop.
- **Round 9** (`mockup/r6/round9.html`, ids `<name>-9`, shots in `mockup/r6/shots9/` at 390, 1024 and 1440): five builder agents, one per variant.
  - PamPam: the countdown is a plain one-line butter pill; the cinema "Next at" is a small tilted sticker instead of the big serif stub.
  - Town: rebuilt from town-r (round 7); flat pastel countdown pill; Starting soon all vertical cards; desktop filters in one toolbar row under the heading.
  - Posh: the round 7 Starting soon ticket restored with posh-r's values; desktop Starting soon is an hour-by-hour agenda.
  - Phantom: Starting soon and Cinemas rebuilt (mascot-face countdown capsule with a filling ring; profile cards with a round logo).
  - Sweatpals: phone unchanged; desktop only.
  - Every variant has a desktop layout from 1024 px; the board has a Phone / Desktop switch (key D) and New / Before on the phone (key B).
- **Round 9 answers:** Chime marked PamPam, Posh, Phantom and Sweatpals "Like parts of it" with no notes. **Town is out.**
- **Figma:** the four variants were captured as editable layers (real text in each variant's fonts, frames, image fills) with Figma's page capture, driven by Playwright at exact widths from a local server.
  - Posters from TMDB came through blank until they were inlined as data URLs before capture.
  - PamPam's stickers use a shared SVG filter; the capture lost them, then dropped SVG images entirely. Fix: copy the needed defs into each SVG, draw it to a canvas and embed it as PNG. So the stickers are images, not vectors.
  - A small "Frame 1" on the Phantom page was not made by us; it was left alone.
- **UI8:** Chime asked to connect it; `claude mcp login UI8` needs a real terminal, so Chime ran it and signed in.

### Tools (`mockup/r6/tools/`)
- `render9.mjs <id>` renders a variant's four pages at 390 (2x), 1024 and 1440 into `mockup/r6/shots9/` and reports sideways scroll.
- `gen-round9.py` + `round9.tpl.html` build the round 9 board; `ROUND9-BRIEF.md` is the builders' brief.
- `fcap.mjs <variant> <page> <width> <captureId> <promptId>` sends one page to Figma. It needs `python3 -m http.server 4321` running in `mockup/r6`, and a capture ID from `generate_figma_design` for each screen. Pass `dry <out.png>` instead of the IDs to preview. Run captures in batches of 6 or fewer: a long-running command was stopped after 5 minutes.
- `sheet.py` makes side-by-side contact sheets.

### Known faults and things not verified
- No variant seen on a real phone or a real laptop; dark mode not designed.
- Between 761 and 1023 px the variants only had to not break; tablets aren't designed.
- On desktop, four variants hide the in-page "Find a film" box to keep one search; in the real site those two searches behave differently.
- Figma screens are faithful layouts, not linked components; Starting soon phone screens are about 25,000 px tall because they list every showing.

## Earlier: finding Sinima's look, design rounds 5 to 8 (Fri 13 to Sat 14 Nov 2026)

Read this section first. Everything below it is background; where they disagree, this is right.

Nothing in the app changed this session. All of it is design exploration, kept local and uncommitted on purpose, because the reference images are other products' copyrighted screens (`docs/design/reference-board/images/` is git-ignored) and the variants imitate them. The last app commit is still `63654cd` (D-61).

### Start here next time
1. **Wait for Chime's round 8 answers.** The board is `mockup/r6/round8.html` (open it in Dia). It has 8 finalists, each redesigned from Chime's round 7 note. Chime will paste "Copy all answers". Then narrow to one or two, make the winner's desktop layout and light and dark, and only build when Chime says build.
2. **Colour is not decided yet.** Chime picked 32 colour references (`docs/design/reference-board/round6-colour-answers.txt`). The plan agreed with Chime: turn them into about 10 Sinima palettes (light and dark, contrast-checked on real rows), then show the chosen variants in the palettes that suit them. One style per variant, never merged.
3. **Open questions from round 8, on the board:** PamPam's stickers still have red inside the drawings; Vocabulary's saved hearts are salmon; Town lost its typewriter font and tilted chips; Posh's caret after "Lagos" does nothing; most variants moved the nav into a **bottom dock** (ask if Chime wants that); none was seen on a real phone.
4. **Still open from round 4:** the Starting soon time filter (30 min · 1 hour · 2 hours · 4 hours · Today); posters for the 13 Nollywood films not on TMDB (Chime to choose: add them to TMDB, or ask distributors); the logo ("all right, but I'm still not convinced").

### How Chime works (saved to memory; follow it)
- **Plenty of references:** 15 to 20 or more per section on a Mobbin board, never 5 or 6.
- **One variant per picked style, never merged** (memory `style-picks-become-separate-variants`).
- **A liked reference means the whole app:** study that app's other Mobbin screens, not just the one picked (memory `liked-reference-means-whole-app`).
- **"Refine" means elevate:** round 7's polish (25 to 43 small value changes each) was judged "minor changes. They didn't really elevate the design." Make visible, structural improvements; keep exactly what Chime likes, rebuild what they don't (memory `refine-means-elevate`).
- **Boards:** a zoom view with the full answer form beside the image; keys ← → for screens, ↑ ↓ for variants, B for before and after, Esc to close; "Copy all answers" to paste back. Every refined card shows Chime's note and "You said → We did".
- **Chime speaks by voice, and the transcription garbles words:** "theme section" means Films, "starting zone" means Starting soon, "hijab" means Ijapa (Town's tortoise), "restaurant" means round.
- **Design skills:** 18 skills from aiforui.dev/skills (Emil Kowalski) were reinstalled fresh in `~/.claude/skills/` and apply in every project. The routing table is in `~/.claude/CLAUDE.md`; the full notes are in `~/.claude/design-skills-guide.md`. The old copies are kept in `~/.claude/skills/.trash/emil-skills-2026-11-04-backup/`. Four are user-only: `/pick-ui-library`, `/prototype`, `/review-animations`, `/learn-taste`.

### What happened, round by round
- **Round 5, design style and colour** (`docs/design/reference-board/round5.html`): Chime said the site "doesn't have character… not a modern design", so the current site became the **wireframe** (structure stays). 241 Mobbin references: 153 for style in six families (bold, playful, editorial, soft, dark, minimal) and 88 for colour. Its zoom was rebuilt so the whole answer form sits beside the image. Chime's picks: `round5-answers.txt` (41 style screens; Ahead's illustration and logo noted).
- **Round 6, colour board** (`round6-colours.html`): Chime said round 5 had too many greens and too little choice, so this has 209 references in 14 colour families, with greens capped at 10, plus the 13 round 5 picks. Answers: `round6-colour-answers.txt`. They group into near-black with one vivid accent (the strongest pattern), purple and indigo, gold and yellow, sky and teal and aurora, colour-blocked, and warm light grounds.
- **Round 6, 41 variants** (`mockup/r6/index.html`): three agents studied 37 liked apps (342 more Mobbin screens in `images/round6/apps/`, notes in the session scratchpad). Six builders made one variant per picked style screen. **How variants work:** `mockup/r6/base/{films,soon,cinemas,yours}.html` are frozen snapshots of the real built site (390 px, light, 17:30 Lagos, 3 hearted cinemas). A variant is `mockup/r6/variants/<id>.css`, `.js` and `.json`, loaded with `?v=<id>`; the JS may add original SVG illustration or restructure the page from what's already on it, never inventing data. Chime marked 19 "Like parts of it" and Nike "Not for us" (`mockup/r6/picks-round6.txt`).
- **Round 7, the 19 refined** (`mockup/r6/refined.html`, ids `<id>-r`): a senior UX audit plus unslop in polish mode, emil-design-eng, mobile-native, break-ui and apple-design; every change logged before → after. Chime kept 8, with notes (`mockup/r6/notes-round7.json`), and said the changes were too minor.
- **Round 8, the 8 redesigned** (`mockup/r6/round8.html`, ids `<id>-8`): Chime's notes from all rounds were turned into nine taste rules (in the brief, `ROUND8-BRIEF.md`, in the session scratchpad): soft not harsh colour; the nav needs designing; Starting soon as rich as Films; the countdown as a designed object (liked: Posh's ticket stub, Sweatpals' white pill); rich cinema cards; keep the liked characters (Ijapa, Phantom's ticket with eyes, Vocabulary's drawings, PamPam's stickers); no neo-brutalism; a big number must earn its space; keep Copilot's sun/moon toggle. Finalists: PamPam (from the original), Town, Posh, Copilot, Phantom, Sweatpals, Vocabulary, (Not Boring) Weather.

### Tools (in the session scratchpad, `scratchpad/r6/`; copy them into the repo if they're needed again)
- `snapshot.mjs` re-makes `mockup/r6/base/` from `out/`.
- `shot.mjs <id> <prefix>` renders one variant's four pages.
- `render-all.mjs <ids>` writes the 2x JPEGs the boards use. Its screen is as tall as the shot so bottom docks sit right; it waits for the DOM, then load, with one retry.
- `gen-index.py`, `gen-refined.py` and `gen-round8.py` build the three boards from the variant JSON; the briefs are `VARIANT-BRIEF.md`, `REFINE-BRIEF.md` and `ROUND8-BRIEF.md`.

### Known faults and things not verified
- No variant was seen on a real phone; all were judged from desktop renders at 390 px.
- The Mac slept several times when the lid closed, which stopped the agents. Keep it open during long runs.
- Mobbin reported high AI usage this month: unlimited during beta, but credits may be needed later, and the budget is $0.
- From before, unchanged: nothing checked on a real phone (sheets, search keyboard, switch); "Your cinemas" quirks; the freshness line could get long; old `/films` links give "page not found".

## Earlier: the theme switch follows Rune Icons (Fri 13 Nov 2026, afternoon)

### Start here next time
0. **Round 4 ended with D-61 (13 Nov, evening).** Chime rejected the Marquee mockup (fonts, colours, no posters) and asked for the previous design plus a Your cinemas tab, which is built (`/yours`). Do not reuse the Marquee look. Still open from Chime's recording: the Starting soon time filter (30 min · 1 hour · 2 hours · 4 hours · Today), to be done in the existing design with posters kept; real posters for 13 Nollywood films not on TMDB (Chime to choose: add them to TMDB, or ask distributors); the logo ("all right, but I'm still not convinced"). For Mobbin boards give 15 to 20 references a section.
1. **Ask Chime how the new switch feels on the phone** (D-60). The comparison page (Rune's frames above ours, a tappable copy at full and quarter speed) was in the session scratchpad, not the repo.
2. **Ask Chime what is next on the review.** Done so far: the tab order (D-55), phone search, the phone chips, the Cinemas tab (D-56, D-57), the light/dark switch (D-58) and its motion (D-60). Chime is happy with the Films, film and Starting soon pages for now.
3. **Open questions with Chime:**
   - Should the switch get a third state, "follow my phone"? Once tapped, there is no way back to the phone's setting.
   - Should the phone pickers go on the Films page and film pages? Chime said Cinemas only for now.
   - Should a saved cinema with nothing more today stay under "Your cinemas"?
4. **How to work with Chime here:**
   - Show results visually, before and after, opened in Dia.
   - Mockups are not builds: nothing goes into the app until Chime says build. ("Let's just use it" with a reference counts as build.)
   - For motion, show the options side by side and playing, with a quarter-speed control.

### What happened this session
- Chime's recording of runeicons: the page cuts in one frame; only the icon moves (shrink, blur and fade out; grow, sharpen and fade in), about 8 frames. The four motion options (`mockup/theme-motion/`) are dropped.
- Built (D-60): no view transition; other transitions off for the switch (`theme-cut`); the icon shows the theme on screen; new sun and moon glyphs; the switch styles moved to `src/styles/theme-switch.css`.
- Checks: theme.spec 11 pass, 384 unit tests, lint and types clean; frames compared with Rune's at 60 fps; code review fixed a test race and an off-centre moon.

### Known faults and things not verified
- Nothing checked on a real phone: the sheets, the search keyboard, the switch.
- When the phone's own setting flips with no choice kept, colours fade across over 150 ms (unchanged from before).
- "Your cinemas" lists only saved cinemas with showings left.
- The freshness line joins one line per source, so it could get long with live data.
- Search lists films with no showings left today.
- Old `/films` links give a "page not found".
- Still open from before: the About page with the TMDB notice, a daily rebuild, live data, "Remind me" after a showing starts, the Kids and Nollywood filters, the font pick.

## Earlier: the circle reveal and four motion options (Thu 12 to Fri 13 Nov 2026, past midnight)

The motion parts are superseded by D-60 above: Chime rejected the circle (D-59) as their portfolio's style, four options were made in `mockup/theme-motion/index.html`, then Chime sent the Rune Icons reference instead.

### What happened this session, in order
1. **Fixes from the first recording (D-55):**
   - The tabs read Films, Cinemas, Starting soon, and `/` is Films (`/films` is gone).
   - The phone search button opens a search box with matching films.
   - The area chips wrap instead of being cut off, and "Starting soon" stays on one line.
2. **Cinemas tab redesign:**
   - Round 3 references (`docs/design/reference-board/round3-cinemas.html`, local only). Chime picked Instacart's list and its web layout.
   - Mockup rounds 1 and 2 (`mockup/cinemas.html`). In the second round Chime asked for better phone filters, centred logos, Magnificent's real logo and better spacing on desktop. Chime also said: "Vet all this design before you show me."
   - Chime picked Option 1, one row of pickers (D-56), then answered the open points (D-57): real logos with a removal route, Cinemas page only, and Leisure Mall merged into Filmhouse Surulere.
3. **Built (D-56, D-57):**
   - logo rows, and phone pickers that open sheets
   - 12 chain logos (`public/logos/`, sources in `data/logos.json`)
   - a footer line on having a logo removed
   - the freshness line under the first heading
4. **Light/dark switch (D-58):**
   - A round button beside search on every screen. It follows the phone until tapped, then keeps the choice (`ls.theme`).
   - A head script in `layout.tsx` applies the kept choice before the first paint, browser bar included.
   - Also fixed: the phone picker labels were cut short at 360 and 320 px.
5. **Switch motion (D-59):** Chime found the instant switch "stagnant". I built a circle reveal using the browser's view transitions, with the icon turning a quarter. Chime then rejected the circle as their portfolio's style, and the four options above were made.
6. **The test build makes its sample data as of 08:00 Lagos**, locally (`playwright.config.ts`) and in CI. A late-evening build drops the day's ended showings, and two HTML tests failed; that broke CI twice.
7. **Memory:** the Mac sat near the memory guard's limit (78%). Browser test runs were refused twice until Chime closed Brave and Dia. Run browser tests one file at a time.

### Where it stands
- **Live:** https://sinima-app.vercel.app. The last app change is `f837df7` (the circle motion); `55fbc40` adds the pick page. CI was green on every push since `a7ff565`.
- **Checks:**
  - 384 unit tests pass.
  - The full browser suite passed on the last app commit, with 11 theme tests.
  - The heaviest page is 188.7 KB of 200.
  - 29 of 43 features pass.
- **Code map additions:**
  - `src/components/CinemaRow.tsx`, `Pickers.tsx`, `Search.tsx`, `Tabs.tsx`, `ThemeToggle.tsx`
  - `src/styles/cinemas.css`
  - `rowWarning` in `src/lib/wording/freshness.ts`
  - `THEME_KEY` in `src/lib/area.ts`
  - `--color-tile-*` tokens

### Known faults and things not verified
- Nothing checked on a real phone: the sheets, the search keyboard, the switch, and the motion. View transitions need iOS 18; older iPhones switch at once.
- "Your cinemas" lists only saved cinemas with showings left.
- The freshness line joins one line per source, so it could get long with live data.
- Search lists films with no showings left today.
- Old `/films` links give a "page not found".
- `src/styles/sinima.css` is 301 lines, just over the guideline of about 300. Move the theme switch rules out when the motion changes.
- Still open from before:
  - the About page with the TMDB notice
  - a daily rebuild
  - live data
  - "Remind me" after a showing starts
  - the Kids and Nollywood filters
  - the font pick

## Earlier: the redesign went live (Thu 12 Nov 2026, evening)


Read this section first. Everything below it is background; where they disagree, this is right.

### Start here tomorrow
1. **Ask Chime for the list of fixes.** Chime's last words: "I like it, it's a good starting point, but there are a lot of things we need to fix." The list has not been given yet. Do not guess it. Collect it, say it back in a table, then fix it item by item.
2. Fix against the live site (https://sinima-app.vercel.app) and the approved mockup (`mockup/index.html`, draft 4). Keep the layout, the Lagoon colours and the motion unless Chime says otherwise.
3. Show results visually (screens side by side, opened in Dia), not as terminal text.

### What happened this session, in order
1. **Day 2, the data** (D-45 to D-47): data format and validator, Lagocine and Veezi parsers, `refresh --fixtures` (sample data on today's dates), TMDB matching with Chime's key. All committed.
2. **Day 3, a first home screen** was built and went live. **Chime rejected it as a design** (D-49): one showing per row on desktop, empty poster boxes, an area dropdown, nothing of the references in it.
3. **Structure first:** a designed PDF, `docs/design/structure/Sinima - Sitemap and user journey (draft 2).pdf`. Chime approved it and all six decisions in it: Cinemas is home, area as chips, a panel per showing, day tabs not weeks, Starting soon as a tab, uncovered cinemas still listed.
4. **Format filter added** as a key feature (D-50): find a film by IMAX, 4D or 3D and by area.
5. **Second reference board** (`docs/design/reference-board/round2.html`, local only): 44 shown, 21 liked, 7 "Not for us". Picks are in `docs/design/REFERENCES.md`. Chime's instruction: follow the picks closely.
6. **Four mockup drafts** in `mockup/`: (1) Danfo colours: layout liked, yellow not; (2) restyled after cofounder.co: rejected; (3) draft 1 again with draft 2's motion; (4) Lagoon colours with a true dark mode: **approved** (D-52, D-53).
7. **Built into the app and deployed** (D-54), commit `df40dda`. A code review at high effort found ten faults; all ten are fixed.

### Where it stands
- **Live:** `/` and `/area/[slug]` (cinemas, soonest first), `/cinema/[id]`, `/films`, `/film/[slug]`, `/soon`; the showing panel (side panel on desktop, sheet on a phone); Share (tilted card, Share, Copy link, WhatsApp); Remind me (.ics); format, area and day filters; hearts and "Your cinemas".
- **Design:** Lagoon in light (Foam page `#eef6f4`, Sea mist `#d9ebe7` where white would be, Lagoon text `#0c3b47`, Teal `#0b6e69` primary), true black in dark with Sea mist text and Teal `#5fd4c8`. Dark mode follows the phone. Fonts: Geist for text, Anton for poster titles and the share headline, both cut down (21.6 KB together).
- **Code map:** tokens `src/styles/tokens.css`; component styles and motion `src/styles/sinima.css` (class names match `mockup/mockup.css`); boards in `src/components/` (`CinemasBoard`, `CinemaBoard`, `FilmsBoard`, `FilmBoard`, `SoonBoard`); shared `Cards.tsx`, `Filters.tsx`, `Showing.tsx`, `Share.tsx`, `Poster.tsx`, `Shell.tsx`; data helpers `src/lib/data/programme.ts`, `format.ts`, `select.ts`; day wording `src/lib/wording/day.ts`.
- **Data:** still sample data from the 11 Nov Lagocine pages; every Book button reads "Sample only". 15 of 31 films have a TMDB poster; the rest get a title poster.
- **Checks:** 366 unit and 44 browser tests; heaviest page 188.0 KB of 200. CI green on `df40dda`. 26 of 40 features pass.
- **The gate:** `.claude/proof.json` runs typecheck, browser tests and budget in order as one check. Chime pre-approves every change to that file; do not ask.

### Open with Chime
- **The fix list** (see Start here).
- **Font:** never picked. Geist is in because the mockup showed it. Six free options are in the mockup's top bar.
- **TMDB hand matches:** Ikenga and Verity are unmatched; Ramayana was matched to "Ramayana: Rise of a Legend" by assumption.
- **The wordmark:** should tapping "Sinima" go to the saved area instead of all of Lagos?
- **Title posters** use deep teal and navy in dark mode too; Chime dislikes a green tint in dark mode and has not commented on these.

### Not built yet
- About page with the TMDB notice (required before launch, D-09).
- Kids and Nollywood/Hollywood filters; "Save image" on the share sheet; the WhatsApp preview image; offline; "Use my location".
- A daily rebuild: the sample site empties two days after each deploy.
- Live data (Lagocine, Day 6 of the plan, D-33).

### Known faults and things not verified
- "Remind me" is still offered after a showing has started.
- Nothing has been checked on a real phone; the motion was not watched by eye in the app; no screen reader pass.
- The fresh-context verifier did not run on the final build (the Mac was at its memory ceiling; closing Dia and Brave frees about 8.9 GB).
- Font sizes are written in `sinima.css`, not as tokens. `validate.ts` does not check `posterPath`. Unused helpers remain (`filmCounts`, `soonCount`, `nextDayName`, `loadArea`, `showingLine`, `showingSentence`).
- A title with a letter outside Anton's cut-down set falls back to Geist on its title poster.

### How Chime works (learned this session; the earlier lists below still hold)
- **Judges by looking.** A design is only real once Chime has seen it. Function passing is not design approval.
- **Follow the picks.** Under each mockup screen, list which references it follows and what was taken from each.
- **Change only what was asked.** "Keep the layout, change the colours" means exactly that. The cofounder.co restyle went further than asked and was rejected.
- **Say it back first.** For a big request, write what was understood and the plan in a table before starting.
- **Documents must look designed** (the structure PDF is the standard).
- **Dictation is loose:** "downfall" meant Danfo; "D9EB7" meant `#d9ebe7`; "start day one" meant the next day.
- **Standing yeses:** automated reviews (one helper at a time), and every `.claude/proof.json` change.
- **Chime thinks out loud and reverses.** A pick is a shortlist until Chime says "approved" or "go with it".

## Earlier: the redesign in progress (Thu 12 Nov 2026)

**Read D-49 first.** Chime rejected the Day 3 home screen as a design. The plan's Day 4 is on hold.

- **Approved:** the structure in `docs/design/structure/Sinima - Sitemap and user journey (draft 2).pdf` (source: `sitemap-and-journey.html` beside it; re-render with Playwright's `page.pdf`). Cinemas first, Films and Starting soon as tabs, area as chips, a panel per showing, day tabs.
- **With Chime now:** `docs/design/reference-board/round2.html`, 44 references in six sections for the new structure (local only, like the first board; answers come back by "Copy all answers"). Chime's share pick from round one (Fixtured) leads the Share section and must go into the app.
- **Mockup (12 Nov):** `mockup/index.html`, draft 3 (D-52): draft 1's design with draft 2's motion. Chime rejected draft 2's cofounder.co style. Draft 4 puts it in Lagoon colours with a true dark mode (D-53). Waiting for Chime on the colours and the font. Posters and fonts under `mockup/` are local only. Still to design after that: Films tab, Starting soon tab, empty and error states; then test IDs, `interactions.json` and the proof design check before any build.
- **Next, in order:** (1) read Chime's answers into `REFERENCES.md`; (2) a font page: free fonts close to TT Neoris (cofounder.co's, paid), each on the same real screen; (3) Danfo colours on real screens, light and dark, contrast checked; (4) two or three full mockups, desktop and phone side by side, real posters, for Chime to pick; (5) only after "go with it": rebuild, checked against the mockup.
- **Posters:** never an empty box. TMDB poster where matched (14 of 31), hand matches next, and a designed title poster for the rest. Real posters for unmatched Nollywood films would need a rule change (posters from films' official pages) or Chime adding them to TMDB.
- **How Chime wants things shown:** documents as designed PDFs, not plain pages; references on a board to tick; say back what was understood before starting.
- **Format filter (D-50):** find a film by format (IMAX, 3D, 4D) and area; only Filmhouse rows carry a format today. It is page 9 of the structure PDF, now draft 2.
- **`.claude/proof.json`:** Chime confirms every change to it in advance (12 Nov); do not ask. It now runs typecheck, browser tests and budget in order as one check.

## Earlier: Day 3 as built (Wed 11 Nov 2026, night)

Read this first, then the Day 2 section under it for the data pipeline. Where they disagree, this one is right.

- **Built:** `/`, `/area/[slug]`, a plain `/film/[slug]`; showing rows, sections by the clock, area picker with a remembered area, "Now showing" with a filter, empty state with neighbouring areas, sample and stale banners. Details and open cases: D-48 and the Day 3 entry in `PROGRESS.md`.
- **Checks:** 324 unit and 32 browser tests pass. 23 of 40 features pass; D3-3 (Chime approves on the phone) is the one Day 3 item left.
- **Waiting for Chime:** a poster pick (`docs/design/direction-board/posters.html`; its poster images are local only, in the git-ignored `images/posters/`); a look on the phone; whether the wordmark should go to the saved area; three TMDB hand matches (Ikenga, Ramayana, Verity).
- **The gate:** `.claude/proof.json` now runs typecheck, then the browser tests (which build the site), then the budget as one check, in that order (Chime's OK, 11 Nov). Before, three checks built or read `.next` at once and the typecheck failed at random.
- **Risks to deal with:** `/` weighs 195.7 KB of 200 with a full programme, so it must carry less before live booking links arrive; the site empties two days after a build; type sizes in components are not tokens; Vercel has not yet been seen running the prebuild step.
- **Do next (Day 4):** film page grouped by area with the Stay or Go tile, cinema page, "Started 5 min ago" rows with no Book link, then the Should items. Wire in posters once Chime picks.

## Earlier: Day 2 (session of Wed 11 Nov 2026, evening to night)

Read this section first. The sections below are background; where they disagree with this one, this one is right. Design, name, working style, cost rules and "watch out for" in the Day 1 section still hold.

### Where it stands
- **Data format and validator** (D2-1): `src/lib/data/types.ts`, `validate.ts`. Every rule in DATA.md §Rules is enforced and tested.
- **Parsers** (D2-2): `scripts/sources/lagocine.ts` (day page and cinema page) and `veezi.ts`, on three cut-down fixtures listed in `tests/fixtures/index.json`.
- **Sample data** (D2-3): `npm run refresh -- --fixtures` writes `data/showtimes.json`, `public/data/all.json` and `public/data/area/<slug>.json` (12 areas) on today's and tomorrow's dates in Lagos. 294 showings a day across 20 cinemas and 31 films. **These files are git-ignored** (D-45): run the command to make them.
- **Credits** (D2-4): `node scripts/tmdb.ts` ran against TMDB with Chime's key. 14 of 31 films matched (all checked by eye); 2 have a credits answer. `data/credits.json` is committed; `refresh` puts the answers on films. The key in `.env.local` is TMDB's short API key, which the script accepts (D-47).
- **Checks:** 301 unit tests and 10 browser tests pass; home page still 162.1 KB of 200 (nothing on screen uses the data yet).
- **Features:** 19 of 40 passing (Days 0, 1 and 2). **Decisions:** D-01 to D-47. Open: O-3, O-7. The neighbouring areas are confirmed and in `data/cinemas.json` (D-46).

### Do next
1. **Posters:** sizes are measured (D-47). On Day 3 show Chime rows with 92 px and 154 px posters and the title tile side by side, then decide. Only 14 of 31 films have a poster.
1. Ask Chime about three hand matches for `data/tmdb-overrides.json`: Ikenga, Ramayana, Verity (see `PROGRESS.md`).
2. **Day 3, the home screen** (`docs/PLAN.md`): `/area/[slug]` and `/`, showing row, area picker, "Now showing" list, empty state, banners. Follow the proof build skill's mockup steps: tokens and shared components first, one screen at a time.
3. **Fresh sample data on every build:** add a `prebuild` step that runs `refresh --fixtures`, and something that rebuilds the site each day (a scheduled GitHub Action is free). Without it the deployed demo shows nothing a day after a deploy.
5. Still to draw: the doodle character and the "nothing showing" screen.

**Needs from Chime**
- The GitHub secret `TMDB_READ_TOKEN` (the same value as in `.env.local`), before the scheduled refresh goes live.
- Nothing more on reviews: Chime said yes to automated reviews (D-46). Run `/code-review --fix` after code changes and the verifier once per unit; still ask before launching several helpers at once. `.env.local` exists (copied from `.env.example`) and is waiting for the token.
- Open the site on the phone, and try adding it to the home screen.

### Found this session
- **Lagocine repeats rows:** 59 of the 353 rows on its 11 Nov day page are exact repeats (all Genesis). Each is counted once.
- **Veezi and Lagocine write some titles differently** ("AGBARA NLA" / "Agbara Nla: The Return"), so film ids from titles alone will not join two sources. Sample data uses Lagocine only. A second live source would need TMDB ids or an alias list first.
- Lagocine's page carries a build stamp (`lagocine-built`); it is used as "when Lagocine read the cinema", which is an inference.
- The commit gate once failed the typecheck while the build was rewriting `.next/types`; it passed on its own and on the retry.

### Not verified
- Review findings left open, listed in `PROGRESS.md` (unchecked fields behind the validator's type; Veezi's year guess; a mistyped area slug; old area files never deleted).
- Live booking links will make data files heavier than the 10.3 KB measured; the limit is 20 KB.
- Everything in the Day 1 list below that needs a real phone.

## Earlier: Day 1 (session of Wed 11 Nov 2026, afternoon to night)

Background. Its "Where it stands" and "Do next" lists are out of date; use the section above.

### Where it stands
- **Name:** Sinima (D-36). Repo `ChimeXXD/sinima`, folder `Projects/Personal Projects/Sinima`, site https://sinima-app.vercel.app (the Vercel project is `sinima-app`; `sinima` was taken).
- **Design, all decided:** direction B · Poster (D-35); type Outfit, self-hosted at 25.5 KB (D-37); logo Ticket S (D-42); colours Ink and blue, black and white with one calm blue (D-43); Doodle illustrations (D-39). UI brief §1 to 3 are written.
- **In the app:** tokens in `src/styles/tokens.css` (Tailwind's theme; its own colours are off, D-38); the logo in the header (`src/components/Logo.tsx`); tab icon, home-screen icons and manifest (`scripts/make-icons.mjs` redraws them from `docs/design/logo/sinima-mark.svg`). The home page is still the placeholder.
- **Core logic, done with tests first** (D1-4 to D1-8): `src/lib/time` (Lagos time, showing state, countdown), `src/lib/wording` (freshness, credits, showing), `src/lib/ics` (the Remind me calendar file). Open cases are settled in D-44.
- **Checks:** 154 unit tests and 10 browser tests pass; home page 162.1 KB of 200. **CI is green on `9d285fe`.**
- **Features:** 15 of 40 passing in `docs/features.json` (Day 0 and all of Day 1). **Decisions:** D-01 to D-44. Open: O-3 (push), O-7 (other cities), O-10 (neighbouring areas).

### What happened this session, in order
1. **Reference board topped up** from 75 to 127 references (every section at 10 or more). Chime answered it: 52 liked, 13 "Not for us". Picks and the pattern summary are in `docs/design/REFERENCES.md`.
2. **Three directions built** (A · Rail, B · Poster, C · Board). Chime asked to choose by looking, not by reading the terminal, so a side-by-side pick page was added. **Chime picked B · Poster.**
3. **Name.** Chime liked Sinima, asked for other options (first a set built on Sinima, which was wrong; then nine unrelated names), and chose **Sinima**. Renamed everywhere: app, package, user agent (`SinimaBot`), docs, GitHub repo, project folder; Chime renamed Vercel.
4. **Direction B put into the app:** tokens, Outfit cut down to fit the 30 KB limit, a stricter colour check, UI brief §1 to 3.
5. **Illustrations:** three styles shown with Pinterest references; **Chime picked Doodle.**
6. **Logo, five rounds.** Six code-drawn icons ("too basic"); 20 options (Chime shortlisted Screen face); a full identity presentation; then Chime reopened logo and colour and asked for more: three mascots generated with Figma AI (owl, agama, popcorn; not picked) and three marks from design prompts; Chime's three finalists refined; **Chime chose Ticket S**, asked for it to be cut properly (the notches were painted circles; now one cut shape with real holes) and shown in six colour sets; **Chime chose Ink and blue**, the colours already in the app.
7. **Logo wired into the app** (header, icons, manifest), tests first.
8. **Core logic built**, tests first (time, wording, calendar file).
9. **CI fixed.** The browser-install step hung on GitHub's package server; it now skips the extra system packages and has a 5-minute limit. No test was removed.

### Do next (Day 2: the data)
1. `src/lib/data/types.ts` (started) and `validate.ts` from `docs/DATA.md`; the DATA.md example must validate and each rule needs a failing fixture.
2. Cut down the saved Lagocine pages in the git-ignored `tmp/audit/` to fixtures (D-24). Parsers for Lagocine and Veezi, tests first. The Silverbird fixture has no year in its dates and 12-hour times: convert through `lagosLocalToUtc`, the only local-to-UTC function.
3. `scripts/refresh.ts --fixtures`: sample data on today's and tomorrow's dates, one file per area.
4. TMDB matching and credits. Decide here where posters come from and what they cost (UI brief §1); if they can't fit the budget and TMDB's terms, posters stay on the film page only.
5. Still to draw: the doodle character and the "nothing showing" screen (Day 3).

**Needs from Chime**
- The GitHub secret `TMDB_READ_TOKEN` (the same value as in `.env.local`), before the scheduled refresh goes live. Claude cannot enter keys.
- A yes on the neighbouring-areas list (O-10), which Claude drafts.
- Open the site on the phone, and try adding it to the home screen.

### Not verified
- Anything on a real phone: the site, the home-screen icon, the calendar file in iPhone and Google Calendar (the Day 5 check).
- The design pages in Dia itself; they were tested in headless Chromium only.
- Poster cost in data (direction B puts one on every row).
- Name clash: two web searches only, no trademark search. `sinima.com` and `sinima.app` belong to others.
- **No automated code review or fresh-context review ran this session**, although Chime's global instructions ask for one after code changes. It launches helper agents, and the cost rule below says to ask first. Chime has been told each time and has not yet said yes or no.

### How Chime likes to work (added this session; the Day 0 list below still holds)
- **Show, don't tell.** For any visual choice, build an HTML page with the options side by side and a way to pick ("Copy my pick" gives one line to paste back). Keep the terminal reply short.
- **Always open every HTML page made for Chime in Dia, without being asked:** `open -a "Dia" <file>`.
- **"Present a logo" means a full identity page**, with the logo and colours together: lockups on dark and light, mark, app icon, one colour, favicon at real sizes, named colour swatches with their uses, type, and the thing in use. `docs/design/direction-board/refine.html` and `ticket.html` are the standard. A plain grid of drafts is "basic".
- Chime thinks out loud and changes direction; a pick is a shortlist until Chime says "go with it". Read what was actually asked (the first names page missed it).
- Chime's notes are dictated, so wording can be loose; when a note is unclear, say how it was read.

### Cost and money rules
- **Never launch parallel agents or forks without asking Chime first and saying what it will cost.** Earlier, four parallel helpers used a whole five-hour usage limit in minutes.
- **No more Figma AI generations without asking.** Three mascot images were made on the GenAI-Labs team (Chime's workplace, with Chime's yes); the cost in credits is not visible to Claude. File: "Sinima logo mascots" (figma.com/design/yuQMvnOTE5B0cH3mWtzSRK).
- The reference library shows a "usage is high this month" notice; it is free during its beta. Pull 6 to 8 results per search.
- $0 is a hard limit.

### Design files, for the record (`docs/design/`)
| File | What it is |
| --- | --- |
| `REFERENCES.md` | Chime's 52 picks and the pattern summary |
| `UI-BRIEF.md` | Direction B, tokens, motion, pages, copy |
| `direction-board/index.html`, `pick.html` | The three directions; the side-by-side pick page |
| `direction-board/names.html` | Name options |
| `direction-board/art.html` | Illustration styles with Pinterest references, first icon drafts |
| `direction-board/logos.html`, `logos2.html` | 20 logo options; round two with mascots and marks |
| `direction-board/identity.html`, `refine.html` | Screen face identity; the three finalists refined |
| `direction-board/ticket.html` | Ticket S sculpted, six colour sets (`ticketPath()` in `ticket.js` generates the mark) |
| `logo/` | Final mark as SVG; Screen face in `archive/`; mascot images in `mascots/` |
| `reference-board/` | Local only, not in the repo (it names the reference library). 127 references; new ones go in the `EXTRA` array |

Skills: `logo-generator` (op7418) is installed. `ip-as-logo` (s1dashu) is not installed; Claude read its instructions from GitHub. Chime can run `npx skills add s1dashu/ip-as-logo-skill`.

### Watch out for (added this session)
- Claude's memory for this project lives under the new folder name; start sessions from `Projects/Personal Projects/Sinima`.
- The colour check (`npm run lint`) fails on any colour written outside `tokens.css`, including named colours and Tailwind's palette classes. Values the HTML needs (the browser-bar colour) are read from `tokens.css` at build time.
- Piping a long build into several `grep` commands hung a shell once; run the build on its own.

## Earlier: Day 0 (first session of Wed 11 Nov 2026)

Background. Its "Where it stands" and "Do next" lists are out of date; use the section above.

### What happened this session, in order
1. **Plan review.** Claude read every file and wrote `docs/PLAN-REVIEW.md`: what would not work as written, features to add, and the phases. Chime said yes to all of it (D-18 to D-25).
2. **Scaffold.** Next.js static export with the pinned versions, placeholder home page and tokens, lint, typecheck, unit tests, budget script, Playwright smoke test.
3. **Budget measured.** The empty app is 131.9 KB JS and 136.1 KB total, gzipped. Limits set at 160 KB JS and 200 KB total per page (D-26, D-28). Chime left the numbers to Claude.
4. **Host: Vercel** (D-27). Chime deployed it; since the rename it is https://sinima-app.vercel.app.
5. **Outreach.** Chime had Claude draft and send two emails from Chime's Gmail in the browser: Lagocine (`contact@lagocine.com`) and Filmhouse (`onlinesupport@filmhouseng.com`). No replies yet.
6. **Repo made public on Day 0** (D-30). GitHub would not run Actions on a private repo without a payment method, and the budget is $0. History was replaced with one clean commit first, because an early commit held a personal email address.
7. **Source audit finished** (D-32). Nothing can be cleared on robots and terms alone, except that Lagocine's own rules allow reading it.
8. **Chime's call: stop asking** (D-33). Lagocine becomes the live source on Day 6, with credit on every row, unless it objects first. No more emails.

### Where it stands
- **Repo:** `ChimeXXD/sinima` (renamed from `lagos-showtimes` on 11 Nov), public, `main` at the commit that holds this file. CI green (lint, typecheck, unit, build, budget, e2e).
- **Deploy:** https://sinima-app.vercel.app loads (HTTP 200, checked 11 Nov after the rename). Not yet opened on Chime's phone.
- **Decisions:** D-01 to D-33 in `docs/DECISIONS.md`. Open: O-1 (name), O-3 (push), O-7 (other cities), O-10 (neighbouring areas list).
- **Features:** 7 of 40 passing in `docs/features.json` (all of Day 0).
- **Data:** the site runs on sample data through Day 5.
  - Fixture on file: `tests/fixtures/silverbird/2026-11-11-ikeja.html` (Silverbird Ikeja's Veezi listing, cut down; 70 showings for today and tomorrow; dates have no year, times are 12-hour).
  - Full saved pages are in the git-ignored `tmp/audit/`, including a Lagocine cinema page and day page ready to cut down on Day 2.
- **Sources, in one line each:**
  - Lagocine: static HTML, rules allow everything. The live source from Day 6 (D-33).
  - Filmhouse, EbonyLife: no times in their HTML; never read directly.
  - Genesis: needs a written yes (D-29); not asked.
  - Silverbird: its Veezi page is readable, but its own terms forbid copying and linking; not read directly, sample fixture only.
- **TMDB:** terms read by Claude (D-31): non-commercial, cache at most 6 months, logo and notice. **The API key is still missing.**

### The plan for Days 1 to 5 (as agreed with Chime)

| Day | Focus | What gets built | What Chime does | Gate |
| --- | --- | --- | --- | --- |
| 1 | The look, and the logic underneath | Three visual directions on one phone page; tokens from the pick; time, showing-state, wording and calendar-file logic, tests first | Picks a direction and the name (O-1) | Direction and name chosen; logic tests green |
| 2 | The data | Data format and validator; readers for Lagocine and the Veezi fixture; sample data moved onto today's dates; one data file per area; TMDB matching | Gives the TMDB key; confirms the neighbouring-areas list (O-10) | Valid data files; both readers green |
| 3 | The home screen | Area pages and all-Lagos page; showing row; area picker; "Now showing" list with filter; empty state; banners | Approves on the phone | A showing found in under 20 seconds |
| 4 | Film, cinema and credits | Film page with the Stay or Go chip; cinema page; started-showing test | Nothing required | Every showing listed; a started showing can't be booked |
| 5 | Reminder, share, install | "Remind me" calendar file; live countdown; WhatsApp share to the exact showing | Checks the reminder on iPhone and Android | Reminder opens in both calendars with the alert |

Extras if a day has room. Day 4: filters, "out about 21:40", "report a wrong time". Day 5: preview card, add-to-home-screen, offline mode. Day 6 hardens and switches on Lagocine; Day 7 is the launch. Details: `docs/PLAN.md`.

### Do next
1. **Day 1, design lane:** references by surface (`docs/design/REFERENCES.md`), three directions at 390 px in `docs/design/direction-board/index.html`, then stop for Chime's pick and the name.
2. **Day 1, core lane, tests first:** `src/lib/time` (`lagos.ts`, `showingState.ts`, `countdown.ts`), `src/lib/wording` (`freshness.ts`, `credits.ts`, `showing.ts`), `src/lib/ics/ics.ts`, exactly as the tables in `docs/DATA.md` (credits wording as revised by D-19; hours band to under 6 h, D-25).
3. Chime: get the free TMDB key (themoviedb.org > Settings > API) into `.env.local` and the GitHub secret `TMDB_READ_TOKEN` before Day 2; open the deploy on the phone.
4. Left over from the code review for Day 1: stop Tailwind's built-in colour classes and named colours slipping past `check-tokens`, and fix the self-referencing tokens in `globals.css`, both when the real palette lands.

### How Chime likes to work (learned this session)
- Anything sent under Chime's name says "I'm Chimezie" and is signed "Chimezie Ekpendu", never "Chime".
- Plain words. Chime asked what "budget" meant: explain a term the first time it appears.
- Plans and comparisons as tables.
- Fewer questions: make the low-risk calls and say what was chosen. Chime said "I'm tired of asking."
- $0 is a hard limit: no paid plans, anywhere.

### Watch out for
- Never fetch a cinema site on a schedule until it is `cleared` (D-08). Never fetch booking links: Filmhouse and Veezi disallow them.
- The repo is public: no personal addresses, keys or full saved pages in commits.
- The proof guard refuses test runs when the Mac is near 80% memory. Closing Dia and Figma frees about 8.9 GB.
- The commit gate refuses a commit when the same command also changes files: edit first, then commit on its own. Changing `.claude/proof.json` needs Chime's OK.
- Rewriting git history is blocked by the permission system unless Chime allows it.
- This Mac runs Node 24.12; CI and `.nvmrc` say 22.
- Agmen (Tactics Board) is being built on the same Mac: one dev server at a time.
