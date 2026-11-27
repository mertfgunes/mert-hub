# Mert Hub

A small home screen of calm phone and tablet games, in English and Turkish.

- **Lantern Night / Fener Gecesi**: hang lanterns on a clock-face ring; 60 levels tuned by simulated players, plus an endless night with drifting stones and big-pop combos.
- **Calm Blocks / Sakin Bloklar**: place shapes, clear lines, chain combos; gets harder as your score climbs.
- **Bazaar Scales / Pazar Terazisi**: hang fruit on a four-pan market scale; sell three of a kind without letting a beam tip.
- **Kilim Weaver / Kilim Dokuyucu**: slide the rows and columns of a loom until it matches a kilim pattern; 40 levels.
- **Ferry Captain / Vapur Kaptanı**: sail between five Istanbul piers and get passengers home before their patience runs out.

Play: https://mertfgunes.github.io/mert-hub/

## Install on an Android phone or tablet

Open the address in Chrome, then tap **Install** (or the ⋮ menu → **Add to Home screen** → **Install**).
It opens full screen with its own icon and works offline. New versions download in the background and
appear the next time the app is opened.

## Add a game

Put the game's single HTML file in `games/`, add one entry to the `GAMES` list in `index.html`,
and add the file to `FILES` in `sw.js`. Bump `CACHE` in `sw.js` whenever files change.

Each game keeps its pure rules in a `/*RULES*/ … /*END RULES*/` block so the tools below can run
the exact game code, and runs its own self-tests when opened with `#test` at the end of the address.

## Tools

Bot players that run the games' own rules, used to set the difficulty:

- `tools/tune-levels.js`: Lantern Night lantern budgets per level: `node tools/tune-levels.js games/lantern-night.html --write`
- `tools/tune-endless.js`: Lantern Night endless mode: `node tools/tune-endless.js games/lantern-night.html`
- `tools/calm-blocks-bots.js`: Calm Blocks difficulty; load into the game page and run `botGames(30, 150)`.
- `tools/tune-scales.js`: Bazaar Scales limits: `node tools/tune-scales.js games/bazaar-scales.html SUB_LIMIT=7`
- `tools/tune-ferry.js`: Ferry Captain arrival rate and patience: `node tools/tune-ferry.js games/ferry-captain.html LATE_TURNS=1000`
- `tools/make-icons.py`: redraws the app icons: `python tools/make-icons.py .`

Kilim Weaver needs no tuner: each level's move limit is its exact shortest solution plus a small allowance.
