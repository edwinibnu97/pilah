# PILAH — Devpost Submission Draft (Arbiter Hacks V1, Theme Track)

> Paste into the Devpost form. Video URL + repo URL + gallery filled in at submit time.
> Submission deadline: **Monday 21 Dec 2026, 12:00 WIB** (00:00 EST).
> Track: **Theme — Rethinking Waste**. Team: solo.

---

## Project title
**PILAH — Waste Sorting Assistant for Indonesian Households**

## Tagline
Sort it right, or it ends up in landfill: a free phone app that tells Indonesian households exactly which bin every item belongs in — and makes sorting a habit.

## Inspiration
Indonesia produces 51.8 million tonnes of waste a year, and 74% of it is still not properly managed (Ministry of Environment and Forestry). I live in Blora, Central Java, and I see the failure start at home: a PET bottle mixed with food waste is worthless to collectors, and a single battery tossed in the bin can pollute 600,000 litres of water. Sorting is the cheapest, highest-impact first step — but when I asked neighbours which bin a sachet, a shampoo bottle, or a used battery goes in, most of them guessed. PILAH exists so nobody has to guess.

## What it does
PILAH is a free, offline-first web app (Indonesian + English) with four connected tools:

- **Check Waste** — search 64 common household items and get the right bin (Organic / Recyclable / Hazardous / Residual) plus a concrete prep tip: rinse it, flatten it, remove the cap, tape the battery terminals.
- **Play Pilah** — a 10-round sorting game against the clock (+10 per correct answer, +5 streak bonus) that trains correct sorting in about 2 minutes, with instant correction when you get one wrong.
- **Log Waste** — weigh and log sorted waste by category, track a weekly goal, and see totals plus an honestly-labelled estimated CO₂-avoided figure.
- **Waste Bank** — a verified drop-off service (Waste4Change, 20,000+ collection points), a Maps search for the nearest community waste bank, and a way to save your own local bank.

No account, no server, no cost — all data stays on the user's phone.

## How we built it
A single self-contained `index.html`: plain HTML + CSS + JavaScript, zero dependencies, zero build step. The knowledge base is a curated `ITEMS[]` array (64 items × 4 bins, each with a handling tip in both languages); the UI is a mobile-first bottom-nav app; state (logs, saved banks, goal, best score) lives in `localStorage`. Deliberately boring technology — a sorting tool has to work on a cheap phone with a bad connection, not just on a judge's laptop. Tested end-to-end with Playwright (search, full 10-round game, logging, waste-bank add, language toggle — 0 JS errors), and the screenshots from that run are the gallery.

## Challenges we ran into
- **Classification is genuinely ambiguous.** A greasy paper bag, a Tetra Pak, a shampoo pump — each sits on a boundary. I resolved every edge case against Indonesia's general sorting guidance and, where collectors disagree, the app says so and defers to the local waste bank instead of pretending certainty.
- **No fabricated data.** I refused to hard-code drop-off addresses I couldn't verify. The app links to one verified national service and to a live Maps search, and lets users add their own local points — honest, but it meant cutting a feature I wanted.
- **CO₂ numbers.** Every public factor I found was a rough average. Rather than hide that, the app states the factors and labels the figure an estimate, so it motivates without misleading.

## Accomplishments that we're proud of
- A complete, working product in one file that a household can actually use today — not a mockup: 64 items with real prep guidance, a playable trainer, a working log with streaks and goals, and a real path to a drop-off point.
- Zero-cost by design: $0 to build, $0 to host, $0 for the user, works offline after first load.
- Bilingual from day one, so the same app serves a family in Blora and an international judge.

## What we learned
That the hardest part of a "simple" app is the data, not the code: getting 64 items classified defensibly took longer than building all four screens. And that admitting uncertainty ("your local rules may differ") builds more trust than a confident wrong answer.

## What's next
1. Grow past 100 items with community submissions.
2. On-device camera identification for items not in the database.
3. Neighbourhood leaderboards — RT/RW-level sorting challenges with a shared weekly goal.
4. One-tap pickup scheduling with Waste4Change and local waste banks.

## Built With
`html` `css` `javascript` `localstorage` — no frameworks, no backend, no APIs.

## Try it out
- Live app: _(GitHub Pages link after repo is published)_
- Source: _(GitHub repo link)_
- Video: _(YouTube link)_

---

## Theme Track paragraph (required — waste problem + how to measure success)

**Problem targeted:** household mis-sorting in Indonesia. 51.8M tonnes of waste per year, 74% unmanaged; the bottleneck is the kitchen bin, where recyclables get contaminated by organics and hazardous items (batteries, lamps, medicine) get mixed into regular trash. **How we'd measure whether it worked:** (1) sorting accuracy — the in-app game's correct-answer rate across sessions, aiming for ≥90% after 3 plays; (2) volume diverted — kg of recyclables + organics logged per household per week vs. the 5 kg default goal; (3) drop-off conversion — how many users save a local waste bank and log a drop-off. A pilot with 20 households in one neighbourhood for 4 weeks would give a real baseline for all three — and the app already records everything needed for that measurement on-device.
