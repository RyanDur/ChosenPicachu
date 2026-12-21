import {store} from '@components/store';

// `AbortSignal.timeout` does this too, but vitest's fake clock cannot move it, and the specs hold the clock
const runsOutAfter = (milliseconds: number): AbortSignal => {
  const waiting = new AbortController();
  setTimeout(() => waiting.abort(), milliseconds);
  return waiting.signal;
};

const untilLeaving = (leaving: AbortSignal): AbortController => {
  const waiting = new AbortController();
  if (leaving.aborted) waiting.abort();
  leaving.addEventListener('abort', () => waiting.abort(), {signal: waiting.signal});
  return waiting;
};

const runsOutOnLeaving = (milliseconds: number, leaving: AbortSignal): AbortSignal => {
  const waiting = untilLeaving(leaving);
  setTimeout(() => waiting.abort(), milliseconds);
  return waiting.signal;
};

type Listening = {readonly signal: AbortSignal; readonly heard: () => void};

const runsOutInSilence = (milliseconds: number, leaving: AbortSignal): Listening => {
  const waiting = untilLeaving(leaving);
  const timesHeard = store<number, number>({slice: {initial: 0, reduce: (heard, more) => heard + more}});
  const waits = (): void => {
    const heardSoFar = timesHeard.state;
    setTimeout(() => {
      if (timesHeard.state === heardSoFar) waiting.abort();
    }, milliseconds);
  };
  waits();
  return {
    signal: waiting.signal,
    heard: () => {
      timesHeard.dispatch(1);
      waits();
    }
  };
};

export const patience = {
  whenStaying: 10_000, whenAMoveMayWait: 5000, whenLeaving: 2000, runsOutAfter, runsOutOnLeaving, runsOutInSilence
};
