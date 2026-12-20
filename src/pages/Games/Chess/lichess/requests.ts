import {asyncFailure, asyncSuccess, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {HTTPError} from '@transport';
import {LineChange, lineChange} from './lineChange';

type Line = {readonly last: Result.Async<void, never>; readonly resting: boolean};

export type Requests = {
  readonly ask: <T>(send: () => Result.Async<T, HTTPError>) => Result.Async<T, HTTPError>;
};

// "waiting one minute before retrying will be sufficient": lichess-org/api, doc/specs/lichess-api.yaml
const restInMilliseconds = 60_000;

const settled = (): Result.Async<void, never> => asyncSuccess<void, never>(undefined);

const reduce = (line: Line, change: LineChange): Line => unions.caseOf(change, 'type', {
  joined: ({last}): Line => ({...line, last}),
  toldToRest: (): Line => ({...line, resting: true}),
  rested: (): Line => ({...line, resting: false})
});

export const requests = (): Requests => {
  const line = store<Line, LineChange>({slice: {initial: {last: settled(), resting: false}, reduce}});
  const rests = (error: HTTPError): void => {
    if (error !== HTTPError.TOO_MANY_REQUESTS || line.state.resting) return;
    line.dispatch(lineChange.toldToRest());
    setTimeout(() => line.dispatch(lineChange.rested()), restInMilliseconds);
  };
  return {
    ask: <T>(send: () => Result.Async<T, HTTPError>) => {
      const answer = line.state.last
        .mBind(() => line.state.resting ? asyncFailure<HTTPError, T>(HTTPError.TOO_MANY_REQUESTS) : send())
        .onFailure(rests);
      line.dispatch(lineChange.joined(answer.either(settled, settled)));
      return answer;
    }
  };
};
