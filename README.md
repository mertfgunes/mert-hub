# Mert Hub

A small home screen of calm phone and tablet games, in English and Turkish.

- **Lantern Night / Fener Gecesi**: hang lanterns on a clock-face ring; 60 levels tuned by simulated players.
- **Calm Blocks / Sakin Bloklar**: place shapes, clear lines, chain combos; gets harder as your score climbs.

Play: https://mertfgunes.github.io/mert-hub/

## Install on an Android phone or tablet

Open the address in Chrome, then tap **Install** (or the ⋮ menu → **Add to Home screen** → **Install**).
It opens full screen with its own icon and works offline.

## Add a game

Put the game's single HTML file in `games/` and add one entry to the `GAMES` list in `index.html`.
Bump `CACHE` in `sw.js` whenever files change, so installed copies pick up the new version.

## Tools

- `tools/tune-levels.js`: re-tunes Lantern Night's lantern budgets with bot players: `node tools/tune-levels.js games/lantern-night.html --write`
- `tools/calm-blocks-bots.js`: bot players for Calm Blocks difficulty; load into the game page and run `botGames(30, 150)`.
- `tools/make-icons.py`: redraws the app icons: `python tools/make-icons.py .`
