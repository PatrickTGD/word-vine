# Word Vine

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/PatrickTGD/word-vine/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/PatrickTGD/word-vine/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for the [Build a Word Game People Want to Play bounty on make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Grow a chain of words — each one longer than the last.

## The twist

Every word you grow must **start with the last letter** of the word before
it, and be **exactly one letter longer**. The vine climbs 3 → 4 → 5 → 6
letters, and keeps climbing while the clock runs. One wrong word does not end
the round — it costs 3 seconds.

## How a round plays

- 90 seconds. Start with any 3-letter word, for example `sun`.
- Each good word scores its length × 10 points, plus 5 more for every word
  already on the vine. A 7-letter word late in a chain is worth a lot.
- Stuck? **Hint** (H) shows a word that fits, for 15 points — click it to
  fill it in. **Prune** (P) cuts the last word off the vine so you can try a
  different branch; twice a round, 10 points each.
- When the clock runs out, the round ends and shows your whole chain, your
  longest word, and your best score. Press Enter to grow a new vine.

## The word list

4,027 common words, typed by hand and grouped by length. Every starting
letter is covered at every length, so no chain ever strands on a dead end:
any word you grow always has a word that can follow it.

## Controls

- Keyboard: type letters, **Enter** to grow, **H** hint, **P** prune,
  **Esc** pause.
- Mouse: click the buttons. Click a hint to fill it in, then click Grow.

## Files

- `game/index.html` — the page; `game/style.css` — the garden look.
- `game/src/main.js` — boot, screens and the round clock.
- `game/src/vine.js` — the rules: chains, points, hints, prunes.
- `game/src/words.js` — the word list, typed by hand, grouped by length.
- `game/src/render.js` — paints the game into the page.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — stages the three screenshot scenes.
- `game/src/config.js` — tuning numbers and colours.
- `game/src/random.js` — a small seeded random generator.

No network, no build step: serve `game/` with any static server and open
`index.html` in desktop Chrome.
