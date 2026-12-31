import {is, not, tryCatch} from '@ryandur/sand';
import {waitFor} from '@testing-library/react';
import {Clock} from '@page/pageTime/browserClock';

type ScheduledRun = {
  readonly key: symbol;
  readonly dueAt: number;
  readonly milliseconds: number;
  readonly repeats: boolean;
  readonly run: () => void;
};

export type SteppedClock = {
  readonly clock: Clock;
  readonly passes: (milliseconds: number) => Promise<void>;
  readonly passesBeforeAnyTimer: (milliseconds: number) => void;
  readonly waitStarts: (milliseconds: number) => Promise<void>;
};

const nextOf = (scheduled: ScheduledRun): readonly ScheduledRun[] =>
  scheduled.repeats ? [{...scheduled, dueAt: scheduled.dueAt + scheduled.milliseconds}] : [];

// waitFor is the public way to lift React's act check, and it runs again what throws, so the error is carried out
const runAndDrawn = async (run: () => void): Promise<void> => {
  const outcome = await waitFor(() => tryCatch(run, thrown => thrown));
  outcome.onFailure(thrown => {
    throw thrown;
  });
};

export const steppedClock = (): SteppedClock => {
  let now = Date.parse('2026-12-20T12:00:00Z');
  let schedule: readonly ScheduledRun[] = [];
  const scheduling = (repeats: boolean) => (milliseconds: number, run: () => void): () => void => {
    const key = Symbol();
    schedule = [...schedule, {key, dueAt: now + milliseconds, milliseconds, repeats, run}];
    return () => {
      schedule = schedule.filter(other => other.key !== key);
    };
  };
  const passesTo = async (moment: number): Promise<void> => {
    const [next] = schedule.filter(({dueAt}) => dueAt <= moment).sort((one, other) => one.dueAt - other.dueAt);
    if (not(is(next))) {
      now = moment;
      return;
    }
    now = Math.max(now, next.dueAt);
    schedule = schedule.flatMap(scheduled => scheduled === next ? nextOf(scheduled) : [scheduled]);
    await runAndDrawn(next.run);
    await passesTo(moment);
  };
  return {
    clock: {now: () => now, after: scheduling(false), every: scheduling(true)},
    passes: milliseconds => passesTo(now + milliseconds),
    // a browser holds back the timers of a tab in the background, while the date goes on
    passesBeforeAnyTimer: milliseconds => {
      now += milliseconds;
    },
    waitStarts: milliseconds => waitFor(() =>
      expect(schedule.map(({dueAt}) => dueAt - now)).toContain(milliseconds))
  };
};
