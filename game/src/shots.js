// The screenshot scenes behind ?shot=howto|play|end. Each one plays the real
// rules forward from a fresh round, steered by a simple autopilot (pick a random
// word that fits the chain), so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { candidates, createVine, submitWord } from './vine.js';
import { pickRandom } from './random.js';
import { SCREEN_HOWTO, SCREEN_OVER, SCREEN_PLAY } from './render.js';

/** Words the play scene grows before the screenshot is taken. */
const PLAY_WORDS = 5;
/** Words the end scene grows: the whole vine, 3 letters up to 10. */
const END_WORDS = 8;
/** Seconds left on the clock in the play scene, so the timer bar is half full. */
const PLAY_TIME_LEFT = 47;

/** Grow the vine by picking random fitting words, at most `count` of them. */
function autoGrow(vine, count) {
  let grown = 0;
  while (grown < count) {
    const options = candidates(vine);
    if (options.length === 0) break;
    const word = pickRandom(options, vine.random);
    if (!submitWord(vine, word)) break;
    grown += 1;
  }
  return grown;
}

/**
 * Set `vine` to the named scene (howto, play or end; any other name is howto)
 * and return the screen to show and what the word box should hold.
 */
export function stageShot(name, random) {
  const vine = createVine(random);
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_HOWTO, vine, inputValue: '' };
  }
  vine.status = 'playing';
  if (name === 'play') {
    autoGrow(vine, PLAY_WORDS);
    vine.timeLeft = PLAY_TIME_LEFT;
    // A word half-typed, so the shot shows the player mid-thought.
    const options = candidates(vine);
    const next = options.length > 0 ? pickRandom(options, vine.random) : '';
    return { screen: SCREEN_PLAY, vine, inputValue: next.slice(0, 3) };
  }
  autoGrow(vine, END_WORDS);
  vine.timeLeft = 0;
  vine.status = 'over';
  return { screen: SCREEN_OVER, vine, inputValue: '' };
}
