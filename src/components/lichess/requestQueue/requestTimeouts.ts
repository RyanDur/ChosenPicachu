import {store} from '@components/store';

const untilLeaving = (leaving: AbortSignal): AbortController => {
  const waiting = new AbortController();
  if (leaving.aborted) waiting.abort();
  leaving.addEventListener('abort', () => waiting.abort(), {signal: waiting.signal});
  return waiting;
};

const neverLeaving = new AbortController().signal;

// `AbortSignal.timeout` runs out too, but vitest's fake clock cannot move it, and the specs hold the clock
const after = (milliseconds: number, leaving = neverLeaving): AbortSignal => {
  const waiting = untilLeaving(leaving);
  setTimeout(() => waiting.abort(), milliseconds);
  return waiting.signal;
};

type LineListener = (line: string) => void;

type SilenceTimer = {readonly signal: AbortSignal; readonly whileListening: (takes: LineListener) => LineListener};

const afterSilence = (milliseconds: number, leaving: AbortSignal): SilenceTimer => {
  const waiting = untilLeaving(leaving);
  const waitsBegun = store<number, number>({slice: {initial: 0, reduce: (begun, more) => begun + more}});
  const waits = (): void => {
    const begunSoFar = waitsBegun.state;
    setTimeout(() => {
      if (waitsBegun.state === begunSoFar) waiting.abort();
    }, milliseconds);
  };
  waits();
  return {
    signal: waiting.signal,
    whileListening: takes => line => {
      if (waiting.signal.aborted) return;
      waitsBegun.dispatch(1);
      waits();
      takes(line);
    }
  };
};

export const requestTimeouts = {
  stayingMilliseconds: 10_000, chatLineMilliseconds: 5000, leavingMilliseconds: 2000, after, afterSilence
};
