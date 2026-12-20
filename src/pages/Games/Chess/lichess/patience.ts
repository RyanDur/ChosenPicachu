// `AbortSignal.timeout` does this too, but vitest's fake clock cannot move it, and the specs hold the clock
const runsOutAfter = (milliseconds: number): AbortSignal => {
  const waiting = new AbortController();
  setTimeout(() => waiting.abort(), milliseconds);
  return waiting.signal;
};

const runsOutOnLeaving = (milliseconds: number, leaving: AbortSignal): AbortSignal => {
  const waiting = new AbortController();
  if (leaving.aborted) waiting.abort();
  leaving.addEventListener('abort', () => waiting.abort(), {signal: waiting.signal});
  setTimeout(() => waiting.abort(), milliseconds);
  return waiting.signal;
};

export const patience = {whenStaying: 10_000, whenLeaving: 2000, runsOutAfter, runsOutOnLeaving};
