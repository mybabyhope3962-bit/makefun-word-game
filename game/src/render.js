// Drawing Letter Ladder as plain page elements: a title screen that
// teaches the game, the climb itself (the ladder of word tiles, the
// entry row, the on-screen keyboard), and the expedition results. Every
// screen is rebuilt from the game state whenever anything changes, so
// what the player sees is always the state the rules in ladder.js hold.
//
// The one letter a rung changes against the rung above it is picked out
// in orange: the whole game is that one change, so the eye goes to it.

import { LADDERS } from './words.js';
import { POINTS } from './config.js';
import { runTotal, stepsTaken, topWord } from './ladder.js';
import { KEY_ROWS } from './input.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A small element helper: tag, class, optional text. */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** '★★★' style stars: filled of three. */
function starsText(stars) {
  return '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
}

/** Seconds as m:ss. */
export function clockText(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * One row of letter tiles for `word`. When `compareTo` is given, the
 * letter that differs from it is marked .changed. `fill` pads a short
 * entry out to four slots with quiet dots.
 */
function wordRow(word, compareTo, kind, fill = false) {
  const row = el('div', `word-row ${kind}`);
  const letters = fill ? word.padEnd(4, '·') : word;
  for (let i = 0; i < letters.length; i++) {
    const tile = el('span', 'tile', letters[i]);
    if (compareTo !== null && compareTo[i] !== letters[i] && letters[i] !== '·') {
      tile.classList.add('changed');
    }
    if (letters[i] === '·') tile.classList.add('empty');
    row.append(tile);
  }
  return row;
}

/** A labelled row: a small tag (START, TARGET) beside the tiles. */
function labelledRow(label, row) {
  const wrap = el('div', 'rung');
  wrap.append(el('span', 'rung-tag', label), row);
  return wrap;
}

/** The title screen: the name, how to play, a worked example, the start. */
export function renderTitle(screen, { best, muted }) {
  screen.replaceChildren();
  const wrap = el('div', 'title-wrap');
  wrap.append(el('h1', 'game-title', 'LETTER LADDER'));
  wrap.append(el('p', 'tagline', 'Climb from one word to another — one letter at a time.'));

  const howto = el('section', 'howto');
  howto.append(el('h2', null, 'How to play'));
  const steps = el('ol', 'howto-steps');
  const stepTexts = [
    'You stand on a word. Type a word that changes exactly one letter of it.',
    'It has to be a word from the game\u2019s list — if a word won\u2019t fit, the game tells you why.',
    'Reach the target word waiting at the bottom of the ladder. Finish near par to earn stars.',
  ];
  for (const text of stepTexts) steps.append(el('li', null, text));
  howto.append(steps);

  const example = el('div', 'example');
  example.append(el('span', 'example-label', 'A two-step climb:'));
  const demo = el('div', 'example-words');
  demo.append(wordRow('RAIN', null, 'demo'));
  demo.append(el('span', 'example-arrow', '→'));
  demo.append(wordRow('RAIL', 'RAIN', 'demo'));
  demo.append(el('span', 'example-arrow', '→'));
  demo.append(wordRow('SAIL', 'RAIL', 'demo'));
  example.append(demo);
  howto.append(example);

  howto.append(el('p', 'controls',
    'Play on your keyboard or tap the letters. Enter plays a word, ⌫ deletes, ' +
    'Undo takes back a rung, and a Hint shows a shortest next step for −30 points. ' +
    'Five ladders make one expedition.'));
  wrap.append(howto);

  const start = el('button', 'big-button', 'Start climbing');
  start.dataset.action = 'start';
  wrap.append(start);
  if (best > 0) wrap.append(el('p', 'best-line', `Best expedition so far: ${best}`));
  wrap.append(muteButton(muted));
  screen.append(wrap);
}

/** The mute toggle, shared by the screens. */
function muteButton(muted) {
  const button = el('button', 'mute-button', muted ? '🔇 Sound off' : '🔊 Sound on');
  button.dataset.action = 'mute';
  return button;
}

/** The climb screen: header, the ladder, feedback, keys, or the solved panel. */
export function renderPlay(screen, run, ui, { muted }) {
  screen.replaceChildren();
  const ladder = run.ladder;
  const wrap = el('div', 'play-wrap');

  const hud = el('header', 'hud');
  hud.append(el('span', 'hud-left',
    `Ladder ${run.index + 1} of ${LADDERS.length} · ${ladder.def.theme}`));
  const hudRight = el('span', 'hud-right');
  const starsSoFar = run.results.reduce((sum, r) => sum + r.score.stars, 0)
    + (ladder.score === null ? 0 : ladder.score.stars);
  hudRight.append(el('span', 'hud-score',
    `Score ${runTotal(run)} · ★ ${starsSoFar}`));
  hudRight.append(muteButton(muted));
  hud.append(hudRight);
  wrap.append(hud);

  const card = el('section', 'climb-card');
  const head = el('div', 'climb-head');
  head.append(
    el('span', null, 'Climb from '),
    el('b', null, ladder.def.start),
    el('span', null, ' to '),
    el('b', null, ladder.def.target),
  );
  card.append(head);
  const sub = el('div', 'climb-sub');
  sub.append(el('span', null, `Par ${ladder.def.par}`));
  sub.append(el('span', null, `Steps ${stepsTaken(ladder)}`));
  const timer = el('span', null, `Time ${clockText(ladder.seconds)}`);
  timer.id = 'timer';
  sub.append(timer);
  sub.append(el('span', null, `Hints left ${POINTS.maxHints - ladder.hintsUsed}`));
  card.append(sub);

  const board = el('div', 'ladder-board');
  ladder.rungs.forEach((word, i) => {
    const above = i === 0 ? null : ladder.rungs[i - 1];
    const kind = word === ladder.def.target ? 'rung-word target-hit' : 'rung-word';
    const row = wordRow(word, above, kind);
    board.append(i === 0 ? labelledRow('START', row) : row);
  });
  if (ladder.status === 'climbing') {
    board.append(wordRow(ladder.entry, topWord(ladder), 'entry-word', true));
    board.append(labelledRow('TARGET', wordRow(ladder.def.target, null, 'target-word')));
  }
  card.append(board);

  const message = el('p', `message ${ui.messageKind}`, ui.message);
  if (ui.shake) message.classList.add('shake');
  card.append(message);

  if (ladder.status === 'solved') {
    card.append(solvedPanel(run));
  } else {
    const actions = el('div', 'actions');
    const hint = el('button', 'action-button', `💡 Hint −${POINTS.hintCost}`);
    hint.dataset.key = 'Hint';
    const undo = el('button', 'action-button', '↩ Undo rung');
    undo.dataset.key = 'Undo';
    actions.append(hint, undo);
    card.append(actions);
    card.append(keyboard());
  }
  wrap.append(card);
  screen.append(wrap);
}

/** The panel that replaces the keyboard when a ladder is solved. */
function solvedPanel(run) {
  const { def, score } = { def: run.ladder.def, score: run.ladder.score };
  const panel = el('section', 'solved-panel');
  panel.append(el('div', 'solved-stars', starsText(score.stars)));
  panel.append(el('h2', 'solved-title',
    `${def.target} reached in ${score.steps} steps — par ${def.par}`));
  const lines = el('div', 'score-lines');
  const rows = [
    ['Solved the ladder', score.base],
    ['Efficiency bonus', score.efficiency],
    ['Time bonus', score.time],
  ];
  if (score.hints > 0) rows.push(['Hints', -score.hints]);
  for (const [label, value] of rows) {
    const row = el('div', 'score-line');
    row.append(el('span', null, label), el('b', null, value > 0 ? `+${value}` : `${value}`));
    lines.append(row);
  }
  const totalRow = el('div', 'score-line total');
  totalRow.append(el('span', null, 'Ladder score'), el('b', null, `${score.total}`));
  lines.append(totalRow);
  panel.append(lines);
  const next = el('button', 'big-button',
    run.index + 1 >= LADDERS.length ? 'See the results' : 'Next ladder →');
  next.dataset.action = 'next';
  panel.append(next);
  return panel;
}

/** The on-screen keyboard: letter rows, with ⌫ and Enter on the last row. */
function keyboard() {
  const board = el('div', 'keyboard');
  KEY_ROWS.forEach((letters, rowIndex) => {
    const row = el('div', 'key-row');
    if (rowIndex === KEY_ROWS.length - 1) {
      const back = el('button', 'key wide', '⌫');
      back.dataset.key = 'Backspace';
      row.append(back);
    }
    for (const letter of letters) {
      const key = el('button', 'key', letter);
      key.dataset.key = letter;
      row.append(key);
    }
    if (rowIndex === KEY_ROWS.length - 1) {
      const enter = el('button', 'key wide enter', 'Enter');
      enter.dataset.key = 'Enter';
      row.append(enter);
    }
    board.append(row);
  });
  return board;
}

/** The results screen: the expedition's five ladders and the total. */
export function renderEnd(screen, run, { best, isBest, muted }) {
  screen.replaceChildren();
  const wrap = el('div', 'end-wrap');
  wrap.append(el('h1', 'end-title', 'Expedition complete!'));
  const total = run.results.reduce((sum, r) => sum + r.score.total, 0);
  const stars = run.results.reduce((sum, r) => sum + r.score.stars, 0);
  wrap.append(el('div', 'final-score', `${total}`));
  wrap.append(el('div', 'final-stars', `${'★'.repeat(stars)}${'☆'.repeat(15 - stars)}  ${stars} of 15 stars`));
  if (isBest) wrap.append(el('p', 'best-line', 'A new best expedition!'));
  else if (best > 0) wrap.append(el('p', 'best-line', `Best expedition so far: ${best}`));

  const table = el('div', 'results');
  for (const result of run.results) {
    const row = el('div', 'result-row');
    row.append(el('span', 'result-theme', result.def.theme));
    row.append(el('span', 'result-words', `${result.def.start} → ${result.def.target}`));
    row.append(el('span', 'result-steps', `${result.score.steps} steps · par ${result.def.par}`));
    row.append(el('span', 'result-stars', starsText(result.score.stars)));
    row.append(el('b', 'result-points', `${result.score.total}`));
    table.append(row);
  }
  wrap.append(table);

  const again = el('button', 'big-button', 'Climb again');
  again.dataset.action = 'again';
  wrap.append(again);
  wrap.append(muteButton(muted));
  screen.append(wrap);
}
