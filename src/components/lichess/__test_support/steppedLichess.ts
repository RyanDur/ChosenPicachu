import {steppedClock} from '@__test_support/steppedClock';
import {settling} from '@__test_support/settling';
import {minuteOfRest, requests, requestTimeouts} from '../requestQueue';

const lichess = 'https://lichess.test';

export const steppedLichess = () => {
  const {clock: {after}, passes, waitStarts} = steppedClock();
  const rest = minuteOfRest(after);
  return {
    request: {lichess, lichessRequests: requests(rest), timeouts: requestTimeouts(after), rest, after},
    passes: settling.after(passes),
    waitStarts
  };
};

export type SteppedRequest = ReturnType<typeof steppedLichess>['request'];
