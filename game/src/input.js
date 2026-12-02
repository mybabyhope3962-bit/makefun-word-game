// Where the player's moves come from: the physical keyboard and the
// on-screen keyboard. Both are funnelled into one handler with a small
// vocabulary — a letter ('A' to 'Z'), 'Enter', 'Backspace', 'Hint' or
// 'Undo' — so main.js never cares which one was used. On-screen keys are
// plain buttons with a data-key attribute, picked up by one delegated
// click listener on the app root.

/** Attach keyboard and click input to `root`, calling handler(key). */
export function attachInput(root, handler) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      handler(event.key.toUpperCase());
      event.preventDefault();
    } else if (event.key === 'Enter' || event.key === 'Backspace') {
      handler(event.key);
      event.preventDefault();
    }
  });
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-key]');
    if (button === null) return;
    handler(button.dataset.key);
  });
}

/** The three rows of the on-screen keyboard, QWERTY order. */
export const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
