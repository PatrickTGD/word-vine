// Boot and the one loop: the round's clock ticks every tenth of a second, and
// the renderer paints what is there. The game moves between four screens:
// how-to-play, play, paused and round over.
//
// ?seed=N fixes the word picks. ?shot=howto|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, ROUND_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { createVine, pruneVine, submitWord, takeHint, tickVine } from './vine.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_HOWTO, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY } from './render.js';
import { stageShot } from './shots.js';

/** How often, in milliseconds, the round's clock ticks. */
const TICK_MS = 100;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** A staged screenshot scene: paint it twice, then tell the shot taker it is ready. */
function runShot(name) {
  const scene = stageShot(name, createRandom(seed));
  const best = name === 'end' ? scene.vine.score : readBest();
  renderer.render({ vine: scene.vine, screen: scene.screen, best });
  const input = document.getElementById('word-input');
  if (scene.inputValue) input.value = scene.inputValue;
  let painted = 0;
  function paint() {
    renderer.render({ vine: scene.vine, screen: scene.screen, best });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** The real game: screens, the clock, and every button and key. */
function runGame() {
  let vine = createVine(createRandom(seed));
  let screen = SCREEN_HOWTO;
  let best = readBest();
  let cameFromPlay = false;
  const startBtn = document.getElementById('start-btn');
  const input = createInput({
    onSubmit(word) {
      if (screen !== SCREEN_PLAY) return;
      if (submitWord(vine, word)) input.clearInput();
      if (vine.timeLeft <= 0) endRound();
      renderer.announce(vine.feedback);
      renderer.render({ vine, screen, best });
    },
    onHint() {
      if (screen !== SCREEN_PLAY) return;
      takeHint(vine);
      renderer.announce(vine.feedback);
      renderer.render({ vine, screen, best });
    },
    onPrune() {
      if (screen !== SCREEN_PLAY) return;
      pruneVine(vine);
      renderer.announce(vine.feedback);
      renderer.render({ vine, screen, best });
    },
    onStart() {
      if (screen === SCREEN_HOWTO && cameFromPlay) {
        // Back from the rules mid-round: resume, do not restart.
        cameFromPlay = false;
        startBtn.textContent = '▶ Start growing';
        screen = SCREEN_PLAY;
        renderer.render({ vine, screen, best });
        // Focus only after the play screen is shown: a hidden input cannot take focus.
        input.focusInput();
        return;
      }
      if (screen === SCREEN_HOWTO || screen === SCREEN_OVER) startRound();
    },
    onResume() {
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        renderer.render({ vine, screen, best });
        // Focus only after the play screen is shown: a hidden input cannot take focus.
        input.focusInput();
      }
    },
    onHelp() {
      if (screen !== SCREEN_PLAY) return;
      cameFromPlay = true;
      startBtn.textContent = '↩ Back to the vine';
      screen = SCREEN_HOWTO;
      renderer.render({ vine, screen, best });
    },
    onAgain() {
      if (screen === SCREEN_OVER) startRound();
    },
    onPauseToggle() {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        renderer.render({ vine, screen, best });
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        renderer.render({ vine, screen, best });
        // Focus only after the play screen is shown: a hidden input cannot take focus.
        input.focusInput();
      }
    },
    onFillHint() {
      if (screen !== SCREEN_PLAY || !vine.hintWord) return;
      input.fillInput(vine.hintWord);
    },
  });

  function startRound() {
    vine = createVine(createRandom(Math.floor(Math.random() * 4294967296)));
    vine.status = 'playing';
    vine.feedback = 'Type any 3-letter word to plant the vine.';
    vine.feedbackKind = 'info';
    screen = SCREEN_PLAY;
    renderer.announce(`Playing. ${ROUND_SECONDS} seconds. Grow a 3-letter word first.`);
    renderer.render({ vine, screen, best });
    // Focus only after the play screen is shown: a hidden input cannot take focus.
    input.focusInput();
  }

  function endRound() {
    vine.status = 'over';
    screen = SCREEN_OVER;
    if (vine.score > best) {
      best = vine.score;
      saveBest(best);
    }
    renderer.announce(`Round over. Score ${vine.score}. Best ${best}.`);
    renderer.render({ vine, screen, best });
  }

  // The clock only runs while the player is on the play screen.
  window.setInterval(() => {
    if (screen !== SCREEN_PLAY) return;
    tickVine(vine, TICK_MS / 1000);
    if (vine.status === 'over') endRound();
    else renderer.render({ vine, screen, best });
  }, TICK_MS);

  // Leaving the tab pauses a running round rather than letting the clock run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      renderer.render({ vine, screen, best });
    }
  });

  renderer.announce('Word Vine. Press Enter or click Start growing to play.');
  renderer.render({ vine, screen, best });
}

if (shot) runShot(shot);
else runGame();
