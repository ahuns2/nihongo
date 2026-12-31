# Nihongo design

A phone app for one learner. Each day has a lesson set in a real place in Japan, and the picture of that place is the one bold thing on the screen. Everything under it is type, rules and one yellow button.

Yellow comes from station signs and platform edges. The lesson's place decides the picture: a ticket machine, a snack aisle, a ramen counter.

## Colors

| Role | Light | Dark |
|---|---|---|
| Page | #FFFFFF | #141414 |
| Text | #141414 | #F4F1EA |
| Quiet text | #5C5C61 | #ABA79D |
| Quiet buttons and fields | #EFEFF1 | #2A2824 |
| Yellow, for the main action and the line being spoken | #FFC21A, text #141414 | same |
| Pale yellow, for your own lines and right answers | #FFE08A | #54430F |

Rules are #E2E2E5 (dark #37352F). Red #D92B1C means recording. The app follows the phone's light or dark setting. The manga page stays black on white because it's printed paper.

## Type

System font for English, Hiragino Sans for Japanese.

- English: 13 captions, 16 quiet text, 17 body, 20 section headings, 26 questions and scene titles, 32 screen titles
- Japanese: 20 in bubbles, 24 sentences, 32 a sentence to say, 36 and 44 long words, 56 tiles, 72 a word, 112 one character

## Space and shape

- Spacing: 4, 8, 12, 16, 20, 28. Page margin 20. Sound out words and manga bubbles size themselves to fit.
- Corners: 12 on buttons, tiles and fields, 20 on speech bubbles. Circles are only for icon buttons.
- Tap targets are at least 44.

## Rules

- One yellow button per screen. On a listening question with no other button, the sound button is the yellow one.
- How-to text shows three times, then goes away.
- Screens slide in over 0.28s. Moving between cards has no animation.
- Removing a word, grading a review and marking a word as known all offer Undo.
- Close and Back stay at the top while the screen scrolls. Going back returns to the same place.
- If a sound can't play, the screen says so.
- No streaks, points or scores for accent.
