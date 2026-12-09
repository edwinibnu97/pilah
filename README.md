# PILAH — Waste Sorting Assistant

> **Arbiter Hacks V1 · Theme Track: Rethinking Waste**
> A free, offline-first web app that helps Indonesian households sort waste correctly — check any item, learn by playing, log what you sort, and find your nearest waste bank.

![PILAH home screen](screenshots/01-home.png)

**Live demo:** open `index.html` — or host it anywhere static (GitHub Pages, Netlify, Vercel). No build step, no backend, no account, no cost.

**Demo video:** _(link added after upload to YouTube)_
**Devpost:** https://arbiter-hacks-v1.devpost.com/

---

## The problem

Indonesia produces **51.8 million tonnes of waste per year, and 74% of it is still not properly managed** (Ministry of Environment and Forestry, via Waste4Change Impact Report 2025). Most of that failure starts at home: recyclables mixed with food waste are worthless to collectors and end up in landfill, while one battery tossed in regular trash can pollute 600,000 litres of water.

Sorting is the cheapest, highest-impact first step — but most people don't know which bin an item belongs in. PILAH answers that question in seconds.

## What it does

| Feature | What the user gets |
|---|---|
| **🔍 Cek Sampah (Sort Guide)** | Search 64 common Indonesian household items → the correct bin (Organic / Recyclable / Hazardous / Residual) + a concrete prep tip (rinse, flatten, remove caps, tape battery terminals…). |
| **🎮 Main Pilah (Sorting Game)** | 10-round trainer: sort items against the clock, +10 per correct answer, +5 streak bonus, instant correction with the right bin. Average person mis-sorts 1 in 3 items — this fixes it in 2 minutes. |
| **📊 Catat Sampah (Waste Log)** | Weigh and log sorted waste by category, track a weekly goal, see totals and an estimated CO₂-avoided figure (with the estimation method stated openly). |
| **🏦 Bank Sampah (Waste Banks)** | Verified drop-off service (Waste4Change, 20,000+ collection points) + Google Maps search for the nearest community waste bank + save your own local bank. |
| **🌐 Bilingual** | Full Indonesian / English toggle — built for Indonesian households, readable by international judges. |

## How it works

```
┌─────────────────────────────────────────────────────┐
│  index.html  (single self-contained file)          │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ ITEMS[]  │  │  I18N    │  │  localStorage    │  │
│  │ 64 items │  │  ID / EN │  │  logs, banks,    │  │
│  │ → 4 bins │  │  strings │  │  goal, best score│  │
│  └──────────┘  └──────────┘  └──────────────────┘  │
│                                                     │
│  UI: Home · Guide · Game · Log · Waste Bank         │
│  (bottom-nav, mobile-first, works on any phone)     │
└─────────────────────────────────────────────────────┘
        No server. No database. No API keys.
        Data never leaves the user's device.
```

**Tech:** plain HTML + CSS + JavaScript. Zero dependencies, zero build tools, zero hosting cost. Deliberately boring technology — the point is that a waste-sorting tool must work on a cheap phone in Blora with a bad connection, not just on a judge's laptop.

## Try it

```bash
# Option 1 — just open it
open index.html            # or double-click in any file manager

# Option 2 — local server
python3 -m http.server 8000
# then visit http://localhost:8000
```

No install, no sign-up. All state (logs, saved waste banks, goal, best score) is stored in `localStorage` on the device.

## Data & honesty notes

- **Item → bin mapping** follows Indonesia's general household sorting guidance (organik / anorganik daur ulang / B3 / residu). The app tells users local rules may differ and to follow their local waste bank.
- **CO₂ factors are rough estimates**, labelled as such in the app and here: recyclable ±1.5 kg CO₂e/kg, compost ±0.8, hazardous ±0.3, residual 0. They are shown to motivate, never presented as measurements. One tree ≈ 21 kg CO₂/year is used for the "trees equivalent" line.
- **Waste4Change** is a real service (w4c.id, founded 2014). The in-app link goes to their real site. No other drop-off addresses are hard-coded — the app links to a Google Maps search for "bank sampah" and lets users save their own local points, so nothing is fabricated.

## Testing

Automated end-to-end check with Playwright (`test-app.cjs`):

- search "botol" → 4 items, detail sheet opens ✔
- full 10-round game, all correct → score 140, end screen ✔
- log 1 kg recyclable + 0.5 kg organic → weekly progress 1.5 / 5 kg ✔
- add a local waste bank ✔
- ID ⇄ EN toggle ✔
- **0 JavaScript errors** ✔

Screenshots from the test run are in `screenshots/` (also used as the Devpost gallery).

## What's next

1. Grow the item database past 100 items with community submissions (photo → bin suggestion).
2. Camera-based identification (on-device model) for items not in the database.
3. Shareable household leaderboard — RT/RW-level sorting challenges with a shared weekly goal.
4. Partnership hooks: one-tap pickup scheduling with Waste4Change / local waste banks.

## License

MIT — free for anyone to use, fork, and adapt for their own community.

## Credits

Built solo by **Edwin Ibnu Khoirul Maulana** (Blora, Central Java, Indonesia) for Arbiter Hacks V1.
Waste data: Indonesian Ministry of Environment and Forestry via Waste4Change Impact Report 2025.
