// The rules of Word Vine, and the state of one round. No DOM in here: this file
// only knows words, chains and points, so the screenshot scenes can drive it
// without a browser.
import {
  HINT_COST,
  MAX_LENGTH,
  POINTS_PER_LETTER,
  PRUNES_PER_ROUND,
  PRUNE_COST,
  ROUND_SECONDS,
  START_LENGTH,
  STREAK_BONUS,
  WRONG_WORD_PENALTY_SECONDS,
} from './config.js';
import { buildWordIndex, wordsOfLength } from './words.js';
import { pickRandom } from './random.js';

/** The word the chain must start with, when there is no chain yet: any letter. */
export const NO_LETTER = null;

/**
 * A fresh round: an empty chain, full time, no score, two prunes, and the word
 * index built once so every check below is a lookup, not a scan.
 */
export function createVine(random) {
  return {
    random,
    index: buildWordIndex(),
    chain: [],
    score: 0,
    prunesLeft: PRUNES_PER_ROUND,
    timeLeft: ROUND_SECONDS,
    status: 'ready',
    feedback: '',
    feedbackKind: 'info',
    hintWord: '',
    lastGain: 0,
  };
}

/** How long the next word must be: 3 to start, then one more each time. */
export function neededLength(vine) {
  if (vine.chain.length === 0) return START_LENGTH;
  return vine.chain[vine.chain.length - 1].length + 1;
}

/** The letter the next word must start with, or null while the chain is empty. */
export function neededLetter(vine) {
  if (vine.chain.length === 0) return NO_LETTER;
  const last = vine.chain[vine.chain.length - 1];
  return last[last.length - 1];
}

/** Every word that could legally follow the chain now, in list order. */
export function candidates(vine) {
  const length = neededLength(vine);
  if (length > MAX_LENGTH) return [];
  const letter = neededLetter(vine);
  const pool = letter === NO_LETTER
    ? wordsOfLength(length)
    : (vine.index.get(`${length}:${letter}`) ?? []);
  return pool.filter((word) => !vine.chain.includes(word));
}

/** True when no word can follow the chain: the player must prune or give up. */
export function isDeadEnd(vine) {
  return candidates(vine).length === 0;
}

/** Points a word of `length` earns at the current streak. */
export function pointsFor(vine, length) {
  return length * POINTS_PER_LETTER + vine.chain.length * STREAK_BONUS;
}

function setFeedback(vine, text, kind) {
  vine.feedback = text;
  vine.feedbackKind = kind;
}

/**
 * Try to grow the vine with `raw` (what the player typed). Returns true when the
 * word grew the vine. A rejected word costs time, never the chain.
 */
export function submitWord(vine, raw) {
  const word = raw.trim().toLowerCase();
  const length = neededLength(vine);
  const letter = neededLetter(vine);
  if (word.length === 0) {
    setFeedback(vine, 'Type a word first.', 'info');
    return false;
  }
  if (word.length !== length) {
    vine.timeLeft = Math.max(0, vine.timeLeft - WRONG_WORD_PENALTY_SECONDS);
    setFeedback(vine, `That word is ${word.length} letters — the vine needs ${length}. (−${WRONG_WORD_PENALTY_SECONDS}s)`, 'wrong');
    return false;
  }
  if (letter !== NO_LETTER && word[0] !== letter) {
    vine.timeLeft = Math.max(0, vine.timeLeft - WRONG_WORD_PENALTY_SECONDS);
    setFeedback(vine, `It must start with “${letter.toUpperCase()}”. (−${WRONG_WORD_PENALTY_SECONDS}s)`, 'wrong');
    return false;
  }
  if (vine.chain.includes(word)) {
    vine.timeLeft = Math.max(0, vine.timeLeft - WRONG_WORD_PENALTY_SECONDS);
    setFeedback(vine, `“${word}” is already on the vine. (−${WRONG_WORD_PENALTY_SECONDS}s)`, 'wrong');
    return false;
  }
  const pool = letter === NO_LETTER
    ? wordsOfLength(length)
    : (vine.index.get(`${length}:${letter}`) ?? []);
  if (!pool.includes(word)) {
    vine.timeLeft = Math.max(0, vine.timeLeft - WRONG_WORD_PENALTY_SECONDS);
    setFeedback(vine, `“${word}” is not in the garden's word list — try another. (−${WRONG_WORD_PENALTY_SECONDS}s)`, 'wrong');
    return false;
  }
  const gain = pointsFor(vine, length);
  vine.chain.push(word);
  vine.score += gain;
  vine.lastGain = gain;
  vine.hintWord = '';
  if (neededLength(vine) > MAX_LENGTH) {
    setFeedback(vine, `Full bloom! “${word}” grew the vine to ${MAX_LENGTH} letters. +${gain} pts`, 'good');
  } else {
    const nextLetter = neededLetter(vine);
    setFeedback(vine, `Grew! “${word}” +${gain} pts — next: starts with “${nextLetter.toUpperCase()}”, ${neededLength(vine)} letters.`, 'good');
  }
  return true;
}

/**
 * Show one word that would grow the vine now, for HINT_COST points. When no
 * word fits, say so and charge nothing: the player should prune instead.
 */
export function takeHint(vine) {
  const options = candidates(vine);
  if (options.length === 0) {
    setFeedback(vine, 'No word fits here — prune the vine (P) to go back a step.', 'info');
    return null;
  }
  const word = pickRandom(options, vine.random);
  vine.hintWord = word;
  vine.score = Math.max(0, vine.score - HINT_COST);
  setFeedback(vine, `Hint: “${word}” fits — type it in, or find your own. (−${HINT_COST} pts)`, 'info');
  return word;
}

/**
 * Cut the last word off the vine and step back one length, for PRUNE_COST
 * points. Returns true when a word was cut.
 */
export function pruneVine(vine) {
  if (vine.chain.length === 0) {
    setFeedback(vine, 'Nothing to prune yet — grow the first word.', 'info');
    return false;
  }
  if (vine.prunesLeft <= 0) {
    setFeedback(vine, 'No prunes left this round.', 'info');
    return false;
  }
  const cut = vine.chain.pop();
  vine.prunesLeft -= 1;
  vine.score = Math.max(0, vine.score - PRUNE_COST);
  vine.hintWord = '';
  setFeedback(vine, `Pruned “${cut}” — the vine is back to ${neededLength(vine)} letters. (−${PRUNE_COST} pts)`, 'info');
  return true;
}

/** Spend `seconds` of the round; the round ends when the time runs out. */
export function tickVine(vine, seconds) {
  if (vine.status !== 'playing') return;
  vine.timeLeft = Math.max(0, vine.timeLeft - seconds);
  if (vine.timeLeft <= 0) vine.status = 'over';
}

/** The longest word on the vine, or '' when the chain is empty. */
export function longestWord(vine) {
  let best = '';
  for (const word of vine.chain) if (word.length > best.length) best = word;
  return best;
}
