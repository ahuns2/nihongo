# Nihongo

A personal Japanese course for the iPhone Home Screen. Plain HTML, CSS and JavaScript, with no build step: host the folder on any HTTPS site.

- `js/lessons.js`: lesson content, three weeks so far. `js/core.js`: scheduling and saved progress. `js/app.js`: screens.
- `audio/manifest.json`: maps a Japanese text to a clip file in `audio/`. Texts without a clip use the phone's own voice. `puck|text` is the second voice, used in scenes.
- `tools/make-audio.mjs` makes the clips with Google Text-to-Speech, and `tools/check-audio.py` checks them.
- `review.html`: a page for a Japanese speaker to check the lessons and send notes back.
- Tests: `npm test`. After changing any file, bump `VERSION` in `sw.js` so phones pick it up.
- `tools/build-dictionary.py` rebuilds `data/dictionary.json`.

Dictionary data: JMdict (EDRDG licence) and Kanjium pitch accents (CC BY-SA 4.0). Scheduler: ts-fsrs (MIT).
