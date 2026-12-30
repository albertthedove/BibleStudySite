# VizBible (vizbible.com)

Static site (no build step). Open `index.html` through any web server, for example `python3 -m http.server`.

## Structure
- `index.html`, `about.html`, `privacy.html`, `terms.html`: site pages.
- `paulmap.html`, `jesusmap.html`: journey maps. Both use `assets/journey-map.js` and read their content from `data/paul-journeys.json` and `data/jesus-journeys.json`.
- `PaulineChurches.html`: New Testament timeline (all 27 books) and churches table. Reads `data/books.json` and `data/churches.json`. **Change a book's date in `books.json` only.**
- `passion.html`, `harmony.html`, `sayings.html`, `prophecy.html`, `sevenchurches.html`, `covenants.html`: Life of Jesus and related pages. Each has a script of the same name in `assets/` and reads `data/passion-week.json`, `harmony.json`, `sayings.json`, `prophecies.json`, `seven-churches.json` or `covenants.json`. They share `assets/verses.js` (KJV/WEB switch, verse blocks, reference links) and `assets/features.css`. Quoted verses are stored in the data files in both the KJV and the World English Bible (both public domain); check a change against a printed Bible.
- `genealogy.html`: "From Adam to Jesus" scroll timeline (Luke 3 and Matthew 1 toggle). Self-contained: its people, dates and captions live in the script inside the page.
- `KingsJudaIsrael.html`: kings table; the chart is built from the table by `assets/kings-timeline.js`.
- `BibleChronos.html`, `BooksGraphs.html`: older pages, now inside the shared shell.
- `assets/site.css`, `assets/site.js`: shared styles, nav and footer. Add a page by adding one line to the `pages` list in `site.js`.
- `data/land.json`, `country-lines.json`, `admin-lines.json`: built-in offline base map (Natural Earth). Esri terrain tiles load on top when available.
- `vendor/`: self-hosted libraries (Leaflet 1.9.4, jQuery, DataTables, Bootstrap, Chart.js, vis-timeline 7.7.3).

## Adding a place to a map
Add an entry to `C` (the city), to `MODERN`, optionally `ART` and `WIKI`, and to a route in `R` in the map's JSON file. Each city lists its events by journey number with a Bible reference.

## Donate button
`assets/site.js` leaves an empty `<span id="donate-slot">` in the footer. Put the donate link or button inside it.

## Before you push a change

1. `python3 tools/stamp.py` refreshes the `?v=` version tags so visitors get the new files instead of cached ones.
2. `python3 tools/check.py` checks the data files, the New Testament dates and local links.
3. Optional: `python3 -m http.server 8099` and `node tools/browser-check.js` (needs `npm install puppeteer-core`) opens every page in headless Chrome.

The same checks run automatically on GitHub for every pull request (`.github/workflows/check.yml`).
