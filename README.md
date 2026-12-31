# Nihongo

A personal Japanese course for the iPhone Home Screen. Plain HTML, CSS and JavaScript, with no build step: host the folder on any HTTPS site.

- `js/lessons.js`: lesson content, all 30 days. `js/core.js`: scheduling and saved progress. `js/app.js`: screens. `js/spaces.js`: where the spaces go when a sentence is shown.
- Each day is topped up to the number of new words in Settings (8 by default). Words are tested by ear, then out loud, then from the page.
- `audio/manifest.json`: maps a Japanese text to a clip file in `audio/`. Texts without a clip use the phone's own voice. Plain text is the main voice. `zephyr|text` and `charon|text` are the other people in scenes.
- `tools/make-audio.mjs` makes the clips with Google Text-to-Speech, and `tools/check-audio.py` checks them.
- `review.html`: a page for a Japanese speaker to check the lessons and send notes back.
- Tests: `npm test`. After changing any file, bump `VERSION` in `sw.js` so phones pick it up.
- `tools/build-dictionary.py` rebuilds `data/dictionary.json`.

Dictionary data: JMdict (EDRDG licence) and Kanjium pitch accents (CC BY-SA 4.0). Scheduler: ts-fsrs (MIT).
