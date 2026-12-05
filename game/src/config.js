// Every tuning number, colour and rule constant for Word Vine, in one place.
// The game is a DOM page at a fixed 1280x720 stage; the layout scales to the window,
// so no rule below depends on the screen size.

/** Seconds of play in one round. */
export const ROUND_SECONDS = 90;

/** The length of the first word in a chain. Each next word is one letter longer. */
export const START_LENGTH = 3;

/** The longest word the chain can reach; the vine stops growing there. */
export const MAX_LENGTH = 10;

/** Points for a word of length L: L times this, plus a streak bonus. */
export const POINTS_PER_LETTER = 10;

/** Extra points for each word after the first in an unbroken chain. */
export const STREAK_BONUS = 5;

/** Seconds lost when a submitted word is rejected. */
export const WRONG_WORD_PENALTY_SECONDS = 3;

/** Points a hint costs (never below zero). */
export const HINT_COST = 15;

/** Points a prune costs (never below zero). */
export const PRUNE_COST = 10;

/** How many prunes a round allows. */
export const PRUNES_PER_ROUND = 2;

/** The key that opens the how-to-play screen again, and the one that pauses. */
export const KEY_HELP = 'h';
export const KEY_PAUSE = 'Escape';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-vine.best';

export const PALETTE = {
  soil: '#12261a',
  soilDeep: '#0c1a12',
  leaf: '#7bc96f',
  leafDeep: '#4a9e4f',
  sprout: '#b8e986',
  cream: '#f2ead8',
  muted: '#a8b89a',
  gold: '#f2c94c',
  flower: '#e8a2c0',
  wrong: '#e5534b',
  panel: '#1b3a28',
  panelEdge: '#2c5238',
  input: '#0f2418',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
