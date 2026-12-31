import {store} from '@components/store';
import type {LichessTime} from '../lichessTime';

type LineListener = (line: string) => void;

type SilenceTimer = {readonly signal: AbortSignal; readonly whileListening: (takes: LineListener) => LineListener};

export type RequestTimeouts = {
  readonly signalAfter: (milliseconds: number, leaving?: AbortSignal) => AbortSignal;
  readonly signalAfterSilence: (milliseconds: number, leaving: AbortSignal) => SilenceTimer;
};

const untilLeaving = (leaving: AbortSignal): AbortController => {
  const waiting = new AbortController();
  if (leaving.aborted) waiting.abort();
  leaving.addEventListener('abort', () => waiting.abort(), {signal: waiting.signal});
  return waiting;
};

const neverLeaving = new AbortController().signal;

export const requestTimeouts = (after: LichessTime['after']): RequestTimeouts => ({
  signalAfter: (milliseconds, leaving = neverLeaving) => {
    const waiting = untilLeaving(leaving);
    after(milliseconds, () => waiting.abort());
    return waiting.signal;
  },
  signalAfterSilence: (milliseconds, leaving) => {
    const waiting = untilLeaving(leaving);
    const waits = (): (() => void) => after(milliseconds, () => waiting.abort());
    const stopsWaiting = store<() => void, () => void>({slice: {initial: waits(), reduce: (_, next) => next}});
    return {
      signal: waiting.signal,
      whileListening: takes => line => {
        if (waiting.signal.aborted) return;
        stopsWaiting.state();
        stopsWaiting.dispatch(waits());
        takes(line);
      }
    };
  }
});
