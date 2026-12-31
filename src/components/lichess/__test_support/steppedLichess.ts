import {steppedClock} from '@__test_support/steppedClock';
import {minuteOfRest, requests, requestTimeouts} from '../requestQueue';

const lichess = 'https://lichess.test';

// a line on a stream, or a request sent too soon, reaches the other side a few real milliseconds later
const landed = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 20));

export const steppedLichess = () => {
  const {clock: {after}, passes} = steppedClock();
  const rest = minuteOfRest(after);
  return {
    request: {lichess, lichessRequests: requests(rest), timeouts: requestTimeouts(after), rest, after},
    passes: async (milliseconds: number): Promise<void> => {
      await landed();
      await passes(milliseconds);
      await landed();
    }
  };
};

export type SteppedRequest = ReturnType<typeof steppedLichess>['request'];
