import {browserClock} from '../browserClock';
import {PageTime, pageTime} from '../pageTime';

type HeldTime = {readonly time: PageTime; readonly movesTo: (moment: string) => void};

const heldIn = (timeZone: string, opened: string): HeldTime => {
  let now = Date.parse(opened);
  return {
    time: pageTime.from({clock: {...browserClock, now: () => now}, timeZone}),
    movesTo: moment => {
      now = Date.parse(moment);
    }
  };
};

export const readerTime = {
  in: (timeZone: string): PageTime => pageTime.from({clock: browserClock, timeZone}),
  heldIn
};
