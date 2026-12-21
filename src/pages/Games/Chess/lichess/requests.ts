import {asyncFailure, asyncSuccess, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {HTTPError} from '@transport';
import {Rest} from './minuteOfRest';

type Last = Result.Async<void, never>;

type Ask = <T>(send: () => Result.Async<T, HTTPError>) => Result.Async<T, HTTPError>;

export type Requests = {
  readonly ask: Ask;
  readonly askWithoutResting: Ask;
  readonly isResting: () => boolean;
};

const settled = (): Last => asyncSuccess<void, never>(undefined);

export const requests = (rest: Rest): Requests => {
  const line = store<Last, Last>({slice: {initial: settled(), reduce: (_, last) => last}});
  const inLine = <T>(send: () => Result.Async<T, HTTPError>): Result.Async<T, HTTPError> => {
    const answer = line.state
      .mBind(() => rest.isOn() ? asyncFailure<HTTPError, T>(HTTPError.TOO_MANY_REQUESTS) : send());
    line.dispatch(answer.either(settled, settled));
    return answer;
  };
  return {
    ask: send => inLine(send).onFailure(rest.told),
    askWithoutResting: inLine,
    isResting: rest.isOn
  };
};
