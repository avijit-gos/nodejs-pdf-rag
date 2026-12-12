/** @format */

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const CONSOLE_METHODS = ["log", "info", "warn", "error"];

export function createSpinner() {
  let timer = null;
  let text = "";
  let frame = 0;
  let originals = {};

  // \r = go to the start of the line, \x1b[2K = clear the line
  const clearLine = () => process.stdout.write("\r\x1b[2K");

  const render = () => {
    clearLine();
    process.stdout.write(`${FRAMES[frame++ % FRAMES.length]} ${text}`);
  };

  const stop = (message) => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      clearLine();
      Object.assign(console, originals);
    }
    if (message) console.log(message);
  };

  const start = (message) => {
    stop();
    text = message;

    // Logs from other modules: clear the spinner, print, then redraw below
    for (const method of CONSOLE_METHODS) {
      const original = console[method];
      originals[method] = original;
      console[method] = (...args) => {
        clearLine();
        original(...args);
        render();
      };
    }

    render();
    timer = setInterval(render, 80);
  };

  const update = (message) => {
    text = message;
    // Draw at once, in case the next step blocks before the timer can run
    if (timer) render();
  };

  return { start, update, stop };
}

// Fail with an error instead of waiting forever on a stuck network call
export function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${label} timed out after ${ms / 1000}s`)),
      ms
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
