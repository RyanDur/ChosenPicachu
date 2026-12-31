import {store} from '@components/store';
import {HTTPError} from '@transport';
import type {LichessTime} from '../lichessTime';

export type Rest = {
  readonly isOn: () => boolean;
  readonly told: (error: HTTPError) => void;
  readonly whenOver: (goesOn: () => void) => void;
};

// "waiting one minute before retrying will be sufficient": lichess-org/api, doc/specs/lichess-api.yaml
const restInMilliseconds = 60_000;

export const minuteOfRest = (after: LichessTime['after']): Rest => {
  const resting = store<boolean, boolean>({slice: {initial: false, reduce: (_, next) => next}});
  return {
    isOn: () => resting.state,
    told: error => {
      if (error !== HTTPError.TOO_MANY_REQUESTS || resting.state) return;
      resting.dispatch(true);
      after(restInMilliseconds, () => resting.dispatch(false));
    },
    whenOver: goesOn => {
      const stopHearing = resting.subscribe(() => {
        stopHearing();
        goesOn();
      });
    }
  };
};
