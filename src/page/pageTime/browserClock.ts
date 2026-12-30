type Wait = (milliseconds: number, run: () => void) => () => void;

export type Clock = {readonly now: () => number; readonly after: Wait; readonly every: Wait};

const after: Wait = (milliseconds, run) => {
  const waiting = setTimeout(run, milliseconds);
  return () => clearTimeout(waiting);
};

const every: Wait = (milliseconds, run) => {
  const repeating = setInterval(run, milliseconds);
  return () => clearInterval(repeating);
};

export const browserClock: Clock = {now: () => Date.now(), after, every};
