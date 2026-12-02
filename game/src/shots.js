// The screenshot scenes behind ?shot=title|play|solved|end. Each one is
// built by playing the real rules in ladder.js from a fresh expedition —
// the same playWord, takeHint and advanceRun calls a player's taps make —
// with fixed words and fixed seconds, so a scene is a frame a real game
// can reach and the same scene is the same frame every time.

import { advanceRun, createRun, playWord, takeHint } from './ladder.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Play `words` on the run's current ladder, solving it at `seconds`. */
function solveWith(run, words, seconds) {
  for (const word of words.slice(0, -1)) {
    const result = playWord(run.ladder, word);
    if (!result.ok) throw new Error(`staged word ${word} refused: ${result.reason}`);
  }
  run.ladder.seconds = seconds;
  const final = playWord(run.ladder, words[words.length - 1]);
  if (!final.solved) throw new Error(`staged climb did not solve with ${words[words.length - 1]}`);
}

/** The title scene: the game's front door, with its how-to panel. */
function stageTitle() {
  return { screen: SCREEN_TITLE, run: null, ui: blankUi() };
}

/**
 * The play scene: the first ladder banked, the second under way — COLD
 * climbed to WORD, a hint already spent on WARD, and WA typed toward it.
 */
function stagePlay() {
  const run = createRun();
  solveWith(run, ['RAIL', 'SAIL'], 18);
  advanceRun(run);
  playWord(run.ladder, 'CORD');
  playWord(run.ladder, 'WORD');
  run.ladder.seconds = 37;
  const hint = takeHint(run.ladder);
  run.ladder.entry = 'WA';
  return {
    screen: SCREEN_PLAY,
    run,
    ui: {
      message: `Hint: ${hint} keeps you on a shortest climb.`,
      messageKind: 'hint',
      shake: false,
    },
  };
}

/**
 * The solved scene: the fourth ladder, HEAD to TAIL, just finished on
 * par, its score panel open over the completed ladder.
 */
function stageSolved() {
  const run = createRun();
  solveWith(run, ['RAIL', 'SAIL'], 18);
  advanceRun(run);
  solveWith(run, ['CORD', 'WORD', 'WARD', 'WARM'], 44);
  advanceRun(run);
  solveWith(run, ['DEED', 'DEER', 'DEAR', 'DEAF', 'LEAF'], 58);
  advanceRun(run);
  solveWith(run, ['HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'], 63);
  return { screen: SCREEN_PLAY, run, ui: blankUi() };
}

/** The end scene: a whole expedition, one ladder taken the long way. */
function stageEnd() {
  const run = createRun();
  solveWith(run, ['RAIL', 'SAIL'], 18);
  advanceRun(run);
  solveWith(run, ['CORD', 'WORD', 'WARD', 'WARM'], 44);
  advanceRun(run);
  solveWith(run, ['DEED', 'DEER', 'DEAR', 'DEAF', 'LEAF'], 58);
  advanceRun(run);
  solveWith(run, ['HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'], 63);
  advanceRun(run);
  solveWith(run, ['LOOK', 'LOCK', 'LACK', 'PACK', 'PACE', 'PAGE'], 88);
  advanceRun(run);
  return { screen: SCREEN_END, run, ui: blankUi() };
}

function blankUi() {
  return { message: '', messageKind: 'info', shake: false };
}

/** Set up the named scene (any other name is the title) for main.js to draw. */
export function stageShot(name) {
  if (name === 'play') return stagePlay();
  if (name === 'solved') return stageSolved();
  if (name === 'end') return stageEnd();
  return stageTitle();
}
