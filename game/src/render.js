// The renderer: one job, paint the game state into the page's DOM. It owns no
// rules and no input; main.js tells it what to show, and it shows it.
import { MAX_LENGTH, ROUND_SECONDS } from './config.js';
import { longestWord, neededLength, neededLetter } from './vine.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SCREENS = [SCREEN_HOWTO, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER];

/** How far apart, in pixels, the vine's leaves sit, from the soil up. */
const LEAF_STEP = 58;
const LEAF_BASE = 10;

function byId(id) {
  return document.getElementById(id);
}

/**
 * Grab the page's elements once and return the painter. `render(state)` paints
 * the screen named by `state.screen` from the round in `state.vine`.
 */
export function createRenderer() {
  const els = {
    score: byId('score'),
    best: byId('best'),
    time: byId('time'),
    timerfill: byId('timerfill'),
    screens: Object.fromEntries(SCREENS.map((name) => [name, byId(`screen-${name}`)])),
    target: byId('target'),
    input: byId('word-input'),
    feedback: byId('feedback'),
    hintLine: byId('hint-line'),
    hintWord: byId('hint-word'),
    prunesLeft: byId('prunes-left'),
    vineLeaves: byId('vine-leaves'),
    chainStrip: byId('chain-strip'),
    finalScore: byId('final-score'),
    finalLine: byId('final-line'),
    finalChain: byId('final-chain'),
    finalBest: byId('final-best'),
    status: byId('status'),
  };

  /** The vine's leaves: the oldest word at the soil, the newest at the top. */
  function paintVine(vine) {
    els.vineLeaves.textContent = '';
    if (vine.chain.length === 0) {
      const empty = document.createElement('div');
      empty.id = 'vine-empty';
      empty.textContent = 'Your vine grows here — plant the first word.';
      els.vineLeaves.appendChild(empty);
      return;
    }
    vine.chain.forEach((word, index) => {
      const leaf = document.createElement('div');
      leaf.className = 'leaf' + (index === vine.chain.length - 1 ? ' newest' : '');
      leaf.style.bottom = `${LEAF_BASE + index * LEAF_STEP}px`;
      leaf.textContent = word;
      const len = document.createElement('span');
      len.className = 'leaf-len';
      len.textContent = `${word.length}`;
      leaf.appendChild(len);
      els.vineLeaves.appendChild(leaf);
    });
  }

  /** The chain as a row of chips under the word box. */
  function paintChainStrip(vine) {
    els.chainStrip.textContent = '';
    for (const word of vine.chain) {
      const chip = document.createElement('span');
      chip.className = 'chain-chip';
      chip.textContent = word;
      els.chainStrip.appendChild(chip);
    }
  }

  function paintTarget(vine) {
    const length = neededLength(vine);
    const letter = neededLetter(vine);
    if (vine.chain.length === 0) {
      els.target.innerHTML = 'Next word: any <b>3</b> letters';
      return;
    }
    if (length > MAX_LENGTH) {
      els.target.innerHTML = 'The vine is in <b>full bloom</b>! 🌻';
      return;
    }
    els.target.innerHTML = '';
    els.target.append('Next word: starts with ');
    const badge = document.createElement('span');
    badge.className = 'target-letter';
    badge.textContent = letter.toUpperCase();
    els.target.appendChild(badge);
    els.target.append(', ');
    const bold = document.createElement('b');
    bold.textContent = String(length);
    els.target.appendChild(bold);
    els.target.append(' letters');
  }

  function paintPlay(vine) {
    els.score.textContent = String(vine.score);
    els.time.textContent = String(Math.ceil(vine.timeLeft));
    const fraction = Math.max(0, vine.timeLeft / ROUND_SECONDS);
    els.timerfill.style.width = `${fraction * 100}%`;
    els.timerfill.classList.toggle('low', vine.timeLeft <= 10);
    els.prunesLeft.textContent = String(vine.prunesLeft);
    els.feedback.textContent = vine.feedback;
    els.feedback.className = vine.feedbackKind;
    els.feedback.id = 'feedback';
    const showHint = vine.hintWord.length > 0;
    els.hintLine.hidden = !showHint;
    if (showHint) els.hintWord.textContent = vine.hintWord;
    paintTarget(vine);
    paintVine(vine);
    paintChainStrip(vine);
  }

  function paintOver(vine, best) {
    // The topbar shows the round as it ended: the final score, the clock at 0.
    els.score.textContent = String(vine.score);
    els.time.textContent = '0';
    els.timerfill.style.width = '0%';
    els.timerfill.classList.remove('low');
    els.finalScore.textContent = String(vine.score);
    const longest = longestWord(vine);
    els.finalLine.innerHTML = '';
    els.finalLine.append(
      `You grew ${vine.chain.length} word${vine.chain.length === 1 ? '' : 's'}` +
      (longest ? ` — longest was “${longest}” (${longest.length} letters).` : '.'),
    );
    els.finalChain.textContent = '';
    for (const word of vine.chain) {
      const chip = document.createElement('span');
      chip.className = 'chain-chip';
      chip.textContent = word;
      els.finalChain.appendChild(chip);
    }
    if (vine.chain.length === 0) {
      const none = document.createElement('span');
      none.className = 'chain-chip';
      none.textContent = 'no words grew this round';
      els.finalChain.appendChild(none);
    }
    els.finalBest.textContent = String(best);
  }

  /** Paint the whole page from `state`: { vine, screen, best }. */
  function render(state) {
    const { vine, screen, best } = state;
    els.best.textContent = String(best);
    for (const name of SCREENS) els.screens[name].hidden = name !== screen;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) paintPlay(vine);
    if (screen === SCREEN_OVER) paintOver(vine, best);
    if (screen === SCREEN_HOWTO) {
      els.score.textContent = String(vine.score);
      els.time.textContent = String(ROUND_SECONDS);
      els.timerfill.style.width = '100%';
      els.timerfill.classList.remove('low');
    }
  }

  /** The screen-reader line: what just happened, in one sentence. */
  function announce(message) {
    els.status.textContent = message;
  }

  return { render, announce, input: els.input };
}
