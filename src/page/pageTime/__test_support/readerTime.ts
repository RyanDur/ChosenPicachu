import {zoneNamed} from '@components/dates/__test_support';
import {is, not, tryCatch} from '@ryandur/sand';
import {waitFor} from '@testing-library/react';
import {browserClock} from '../browserClock';
import {PageTime, pageTime} from '../pageTime';

type HeldTime = {readonly time: PageTime; readonly movesTo: (moment: string) => void};

const heldIn = (timeZone: string, opened: string): HeldTime => {
  let now = Date.parse(opened);
  return {
    time: pageTime.from({clock: {...browserClock, now: () => now}, timeZone: zoneNamed(timeZone)}),
    movesTo: moment => {
      now = Date.parse(moment);
    }
  };
};

type ScheduledRun = {
  readonly key: symbol;
  readonly dueAt: number;
  readonly milliseconds: number;
  readonly repeats: boolean;
  readonly run: () => void;
};
type SteppedTime = {readonly time: PageTime; readonly passes: (milliseconds: number) => Promise<void>};

const nextOf = (scheduled: ScheduledRun): readonly ScheduledRun[] =>
  scheduled.repeats ? [{...scheduled, dueAt: scheduled.dueAt + scheduled.milliseconds}] : [];

// waitFor is the public way to lift React's act check, and it runs again what throws, so the error is carried out
const runAndDrawn = async (run: () => void): Promise<void> => {
  const outcome = await waitFor(() => tryCatch(run, thrown => thrown));
  outcome.onFailure(thrown => {
    throw thrown;
  });
};

const stepped = (): SteppedTime => {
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
    now = next.dueAt;
    schedule = schedule.flatMap(scheduled => scheduled === next ? nextOf(scheduled) : [scheduled]);
    await runAndDrawn(next.run);
    await passesTo(moment);
  };
  return {
    time: pageTime.from({
      clock: {now: () => now, after: scheduling(false), every: scheduling(true)}, timeZone: 'UTC'
    }),
    passes: milliseconds => passesTo(now + milliseconds)
  };
};

export const readerTime = {
  in: (timeZone: string): PageTime => pageTime.from({clock: browserClock, timeZone: zoneNamed(timeZone)}),
  heldIn,
  stepped
};
