// Letter Ladder's entry point: it owns the screen the player is on, the
// run in progress and the latest line of feedback, and it turns the keys
// from input.js and the buttons render.js draws into moves in ladder.js.
// With ?shot=<scene> in the address it stages a screenshot scene from
// shots.js instead of starting at the title, and raises
// window.__shotReady once the scene is drawn.

import { POINTS } from './config.js';
import {
  advanceRun,
  createRun,
  playWord,
  takeHint,
  topWord,
  undoRung,
} from './ladder.js';
import { attachInput } from './input.js';
import {
  SCREEN_END,
  SCREEN_PLAY,
  SCREEN_TITLE,
  clockText,
  renderEnd,
  renderPlay,
  renderTitle,
} from './render.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';

const app = document.getElementById('app');
const screenEl = document.getElementById('screen');
const statusEl = document.getElementById('status');

let screen = SCREEN_TITLE;
let run = null;
let ui = { message: '', messageKind: 'info', shake: false };
let best = readBest();
let isBest = false;

function readBest() {
  try {
    return Number(localStorage.getItem('letter-ladder-best') ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem('letter-ladder-best', String(value));
  } catch {
    // A browser that refuses storage just forgets the best between visits.
  }
}

function setMessage(message, kind = 'info', shake = false) {
  ui = { message, messageKind: kind, shake };
  statusEl.textContent = message;
}

function welcomeMessage() {
  const ladder = run.ladder;
  setMessage(`Change one letter of ${ladder.def.start} to start the climb.`);
}

function render() {
  if (screen === SCREEN_TITLE) {
    renderTitle(screenEl, { best, muted: sound.muted });
  } else if (screen === SCREEN_PLAY) {
    renderPlay(screenEl, run, ui, { muted: sound.muted });
  } else {
    renderEnd(screenEl, run, { best, isBest, muted: sound.muted });
  }
}

function startRun() {
  run = createRun();
  isBest = false;
  screen = SCREEN_PLAY;
  welcomeMessage();
  render();
}

function nextLadder() {
  advanceRun(run);
  if (run.finished) {
    screen = SCREEN_END;
    const total = run.results.reduce((sum, r) => sum + r.score.total, 0);
    isBest = total > best;
    if (isBest) {
      best = total;
      saveBest(best);
    }
    sound.fanfare();
    setMessage('');
  } else {
    welcomeMessage();
  }
  render();
}

function handleKey(key) {
  if (screen === SCREEN_TITLE) {
    if (key === 'Enter') startRun();
    return;
  }
  if (screen === SCREEN_END) {
    if (key === 'Enter') startRun();
    return;
  }
  const ladder = run.ladder;
  if (ladder.status === 'solved') {
    if (key === 'Enter') nextLadder();
    return;
  }
  if (/^[A-Z]$/.test(key)) {
    if (ladder.entry.length < 4) {
      ladder.entry += key;
      sound.key();
      setMessage(ui.message, ui.messageKind);
      render();
    }
    return;
  }
  if (key === 'Backspace') {
    ladder.entry = ladder.entry.slice(0, -1);
    render();
    return;
  }
  if (key === 'Hint') {
    const hint = takeHint(ladder);
    if (hint !== null) {
      setMessage(`Hint: ${hint} keeps you on a shortest climb.`, 'hint');
      sound.key();
    } else if (ladder.hintsUsed >= POINTS.maxHints) {
      setMessage('No hints left on this ladder.', 'error');
    } else {
      setMessage('No shorter climb from here.', 'error');
    }
    render();
    return;
  }
  if (key === 'Undo') {
    if (undoRung(ladder)) {
      setMessage(`Took back the last rung. You stand on ${topWord(ladder)}.`);
      sound.key();
    } else {
      setMessage('Nothing to take back yet.', 'error');
    }
    render();
    return;
  }
  if (key === 'Enter') {
    if (ladder.entry.length < 4) {
      setMessage('A rung is four letters long.', 'error', true);
      sound.bad();
      render();
      return;
    }
    const word = ladder.entry;
    const result = playWord(ladder, word);
    if (!result.ok) {
      setMessage(result.reason, 'error', true);
      sound.bad();
    } else if (result.solved) {
      setMessage('');
      sound.solved();
    } else {
      setMessage(`${word} fits. Now change one letter of ${word}.`, 'good');
      sound.good();
    }
    render();
  }
}

function handleAction(action) {
  if (action === 'start' || action === 'again') startRun();
  else if (action === 'next') nextLadder();
  else if (action === 'mute') {
    sound.toggleMuted();
    render();
  }
}

attachInput(app, handleKey);
app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (button !== null) handleAction(button.dataset.action);
});

// The par-time clock: while a ladder is being climbed, its seconds tick
// up and only the clock's own text is redrawn, so typing is never
// interrupted by a re-render.
setInterval(() => {
  if (screen !== SCREEN_PLAY || run === null) return;
  if (run.ladder.status !== 'climbing') return;
  run.ladder.seconds += 0.25;
  const timer = document.getElementById('timer');
  if (timer !== null) timer.textContent = `Time ${clockText(run.ladder.seconds)}`;
}, 250);

const shot = new URLSearchParams(location.search).get('shot');
if (shot !== null) {
  const staged = stageShot(shot);
  screen = staged.screen;
  run = staged.run;
  ui = staged.ui;
  statusEl.textContent = ui.message;
  render();
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
} else {
  render();
}
