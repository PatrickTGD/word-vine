// Input: keyboard and mouse, both. Typing goes to the word box; Enter grows the
// vine; the buttons do the rest. Single-letter shortcuts (H hint, P prune) only
// fire when the player is not typing in the word box, so they never eat a letter.
import { KEY_HELP, KEY_PAUSE } from './config.js';

function on(id, event, fn) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(event, fn);
}

/**
 * Wire the page's controls to `actions` and return the input helpers.
 * actions: onSubmit(word), onHint(), onPrune(), onStart(), onResume(),
 * onHelp(), onAgain(), onPauseToggle(), onFillHint().
 */
export function createInput(actions) {
  const input = document.getElementById('word-input');

  on('grow-btn', 'click', () => actions.onSubmit(input.value));
  on('hint-btn', 'click', () => actions.onHint());
  on('prune-btn', 'click', () => actions.onPrune());
  on('help-btn', 'click', () => actions.onHelp());
  on('start-btn', 'click', () => actions.onStart());
  on('resume-btn', 'click', () => actions.onResume());
  on('again-btn', 'click', () => actions.onAgain());
  on('hint-word', 'click', () => actions.onFillHint());

  // Enter in the word box grows the vine with what is typed.
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      actions.onSubmit(input.value);
    }
  });

  // Shortcuts, only when the player is not typing a word.
  document.addEventListener('keydown', (event) => {
    const typing = document.activeElement === input;
    if (event.key === KEY_PAUSE) {
      event.preventDefault();
      actions.onPauseToggle();
      return;
    }
    if (typing) return;
    const key = event.key.toLowerCase();
    if (key === KEY_HELP) actions.onHint();
    else if (key === 'p') actions.onPrune();
    else if (key === 'enter') actions.onStart();
  });

  return {
    /** Put the cursor in the word box, ready to type. */
    focusInput() {
      input.focus();
    },
    /** Empty the word box after a word grows. */
    clearInput() {
      input.value = '';
    },
    /** Fill the word box with `word` (a clicked hint) and focus it. */
    fillInput(word) {
      input.value = word;
      input.focus();
    },
    /** What is typed right now. */
    currentWord() {
      return input.value;
    },
  };
}
