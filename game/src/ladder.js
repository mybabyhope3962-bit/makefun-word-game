// The rules of Letter Ladder, with no eye on the screen: a ladder is a
// start word, a target word and the rungs the player has climbed between
// them. A new rung counts when it is a word from the list, differs from
// the rung above it by exactly one letter, and is not already on the
// ladder. Reaching the target solves the ladder and scores it.
//
// This module never touches the page, so the tests can play whole
// expeditions headlessly through the same functions the screen uses.

import { LADDERS, WORDS } from './words.js';
import { POINTS, STAR_STEPS_OVER_PAR } from './config.js';

/** True when a and b are the same length and differ in exactly one place. */
export function differsByOne(a, b) {
  if (a.length !== b.length) return false;
  let diffs = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diffs++;
  }
  return diffs === 1;
}

/** Every list word one letter away from `word`. */
export function neighboursOf(word) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    for (let code = 65; code <= 90; code++) {
      const next = word.slice(0, i) + String.fromCharCode(code) + word.slice(i + 1);
      if (next !== word && WORDS.has(next)) out.push(next);
    }
  }
  return out;
}

/**
 * The shortest climb from `from` to `target` through the word list, as an
 * array of words including both ends, or null when there is none. The
 * hint button walks the player along this path.
 */
export function shortestPath(from, target) {
  if (from === target) return [from];
  const prev = new Map([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const word = queue.shift();
    for (const next of neighboursOf(word)) {
      if (prev.has(next)) continue;
      prev.set(next, word);
      if (next === target) {
        const path = [target];
        for (let w = word; w !== null; w = prev.get(w)) path.unshift(w);
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/** A fresh ladder: just its start word on the board, nothing typed yet. */
export function createLadder(def) {
  return {
    def,
    rungs: [def.start],
    entry: '',
    status: 'climbing',
    hintsUsed: 0,
    seconds: 0,
    score: null,
  };
}

/** The word at the top of the ladder, the one a new rung must follow. */
export function topWord(ladder) {
  return ladder.rungs[ladder.rungs.length - 1];
}

/** Steps taken so far: every rung after the start word. */
export function stepsTaken(ladder) {
  return ladder.rungs.length - 1;
}

/**
 * Why `word` cannot be played on `ladder`, or null when it can. The
 * reasons are worded for the player; render.js shows them as they are.
 */
export function whyNot(ladder, word) {
  if (word.length !== 4) return 'A rung is four letters long.';
  if (!WORDS.has(word)) return `${word} is not in the word list.`;
  if (word === topWord(ladder)) return 'That is the word you are standing on.';
  if (ladder.rungs.includes(word)) return `${word} is already on this ladder.`;
  if (!differsByOne(topWord(ladder), word)) {
    return `Change exactly one letter of ${topWord(ladder)}.`;
  }
  return null;
}

/**
 * Play `word` on `ladder`. Returns { ok: true, solved } or
 * { ok: false, reason }. Solving the ladder scores it at once, using the
 * ladder's elapsed seconds, so the result screen can show the breakdown.
 */
export function playWord(ladder, word) {
  const reason = whyNot(ladder, word);
  if (reason !== null) return { ok: false, reason };
  ladder.rungs.push(word);
  ladder.entry = '';
  if (word !== ladder.def.target) return { ok: true, solved: false };
  ladder.status = 'solved';
  ladder.score = scoreLadder(ladder);
  return { ok: true, solved: true };
}

/** Take back the last rung (never the start word). True when one went. */
export function undoRung(ladder) {
  if (ladder.status !== 'climbing' || ladder.rungs.length <= 1) return false;
  ladder.rungs.pop();
  ladder.entry = '';
  return true;
}

/**
 * The next word of a shortest climb from the top of the ladder, or null
 * when the ladder is solved or no climb exists. Costs one hint of the
 * ladder's allowance; the caller charges the points at scoring time.
 */
export function takeHint(ladder) {
  if (ladder.status !== 'climbing') return null;
  if (ladder.hintsUsed >= POINTS.maxHints) return null;
  const path = shortestPath(topWord(ladder), ladder.def.target);
  if (path === null || path.length < 2) return null;
  ladder.hintsUsed++;
  return path[1];
}

/** Stars for a solved ladder, from its steps against par. */
export function starsFor(steps, par) {
  const over = steps - par;
  if (over <= STAR_STEPS_OVER_PAR.three) return 3;
  if (over <= STAR_STEPS_OVER_PAR.two) return 2;
  return 1;
}

/**
 * The score of a solved ladder and how it was made: the solve points, an
 * efficiency bonus for steps saved under par + slack, a time bonus for
 * seconds left of the par time, minus the hint costs.
 */
export function scoreLadder(ladder) {
  const steps = stepsTaken(ladder);
  const saved = Math.max(0, ladder.def.par + POINTS.stepSlack - steps);
  const efficiency = saved * POINTS.stepBonus;
  const timeLeft = Math.max(0, POINTS.parSeconds - Math.floor(ladder.seconds));
  const time = Math.min(POINTS.timeBonusMax, timeLeft);
  const hints = ladder.hintsUsed * POINTS.hintCost;
  return {
    steps,
    stars: starsFor(steps, ladder.def.par),
    base: POINTS.solve,
    efficiency,
    time,
    hints,
    total: Math.max(0, POINTS.solve + efficiency + time - hints),
  };
}

/** A fresh expedition: the first ladder ready, no results yet. */
export function createRun() {
  return {
    index: 0,
    results: [],
    ladder: createLadder(LADDERS[0]),
    finished: false,
  };
}

/** The run's running total: finished ladders plus the current one's, if solved. */
export function runTotal(run) {
  let total = 0;
  for (const result of run.results) total += result.score.total;
  if (run.ladder.score !== null) total += run.ladder.score.total;
  return total;
}

/**
 * Move a run on after its ladder is solved: bank the result and open the
 * next ladder, or finish the expedition after the last one.
 */
export function advanceRun(run) {
  if (run.ladder.status !== 'solved') return false;
  run.results.push({
    def: run.ladder.def,
    rungs: [...run.ladder.rungs],
    score: run.ladder.score,
  });
  run.index++;
  if (run.index >= LADDERS.length) {
    run.finished = true;
  } else {
    run.ladder = createLadder(LADDERS[run.index]);
  }
  return true;
}
