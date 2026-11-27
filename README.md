# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/everybodyclaude/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/everybodyclaude/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Deal Check UK** is a Black Friday and Cyber Monday 2026 deal finder for UK shoppers, in GBP. Every deal's sale price
and usual price was read on the store's own product page on 27 November 2026, and each deal shows when it was checked.
Each deal also gets a verdict on whether the discount is real: *New low*, *Strong price*, *Modest saving*,
*RRP discount only*, *Cheaper elsewhere* or *Been cheaper*.

- Search by product, brand or store; filter by category, store, minimum discount and verdict; sort by verdict,
  % off, £ saving, price or check time.
- The same product at different stores is compared side by side, so a "deal" that is cheaper elsewhere says so.
- Each usual price says what it is: a store's previous "Was" price (with its dates where the store shows them) or
  only a list price (RRP).
- Plain static files in `app/` (HTML, CSS and small ES modules, no framework and no build step). The site makes no
  network requests, so it works offline, on desktop and on a phone.

## Run it

```sh
node serve.ts                                   # serves app/ on http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # copies app/ and screenshots/, writes out/dossier.json
```

Requires Node 22; only the standard library is used. You can also open `app/index.html` through any static file server.

## Deal sources

Prices were read on the stores' own product pages, which every deal links to:

- [Amazon.co.uk](https://www.amazon.co.uk/)
- [John Lewis](https://www.johnlewis.com/)
- [Currys](https://www.currys.co.uk/)

Deals sources used to find deals and to back the "New low" verdicts (quoted on each deal that cites them):

- TechRadar: [The best Black Friday deals in the UK in 2026 (live)](https://www.techradar.com/live/news/black-friday-deals-uk-2026-november-26),
  [Amazon Black Friday deals live](https://www.techradar.com/live/news/amazon-uk-black-friday-deals-2026-november-26) and
  [The best Black Friday headphone deals 2026](https://www.techradar.com/audio/wireless-headphones/the-best-black-friday-headphone-deals-2026-massive-savings-on-top-class-models-from-apple-bose-sony-and-more)
- What Hi-Fi?: [The best Black Friday 2026 UK deals](https://www.whathifi.com/news/black-friday-deals-sales)
- The Independent: "Best Black Friday deals in 2026 LIVE" (27 November 2026)
- The stores' own Black Friday pages: [Amazon](https://www.amazon.co.uk/events/blackfriday),
  [John Lewis](https://www.johnlewis.com/black-friday/c6000670128) and [Currys](https://www.currys.co.uk/black-friday.html)

A deal was listed only when its store's product page showed the price at the time of checking. Prices change quickly
over the Black Friday weekend, so the store's page always has the final say.

## Layout

- `app/`: the site. `data/` holds the deals, the record of each price check, and the deals sources; `lib/` has the
  filtering, comparison and verdict logic; `views/` renders the list, cards, filters and deal pages
- `tools/`: headless-Chrome scripts used to research deals, recheck prices, test the site offline and take screenshots
- `screenshots/`: renders of the site; `main.ts` writes the make.fun dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=@body-every&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
