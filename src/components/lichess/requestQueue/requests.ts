import {asyncFailure, asyncSuccess, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {HTTPError} from '@transport';
import {Rest} from './minuteOfRest';

type QueueTail = Result.Async<void, never>;

export type Asker = <T>(send: () => Result.Async<T, HTTPError>) => Result.Async<T, HTTPError>;

export type Requests = {
  readonly ask: Asker;
  readonly askWithoutResting: Asker;
  readonly askGivingWay: <T>(send: (cutInto: AbortSignal) => Result.Async<T, HTTPError>) => Result.Async<T, HTTPError>;
  readonly cutIn: Asker;
  readonly isResting: () => boolean;
};

const settled = (): QueueTail => asyncSuccess<void, never>(undefined);

export const requests = (rest: Rest): Requests => {
  const line = store<QueueTail, QueueTail>({slice: {initial: settled(), reduce: (_, last) => last}});
  const inLine = <T>(send: () => Result.Async<T, HTTPError>): Result.Async<T, HTTPError> => {
    const answer = line.state
      .mBind(() => rest.isOn() ? asyncFailure<HTTPError, T>(HTTPError.TOO_MANY_REQUESTS) : send());
    line.dispatch(answer.either(settled, settled));
    return answer;
  };
  const ask: Asker = send => inLine(send).onFailure(rest.told);
  const givingWay = store<AbortController, AbortController>(
    {slice: {initial: new AbortController(), reduce: (_, next) => next}}
  );
  const askGivingWay: Requests['askGivingWay'] = send => {
    const {signal} = givingWay.state;
    return ask(() => signal.aborted ? asyncFailure(HTTPError.NETWORK_ERROR) : send(signal))
      .or(error => signal.aborted ? askGivingWay(send) : asyncFailure(error));
  };
  return {
    ask,
    askWithoutResting: inLine,
    askGivingWay,
    // Lichess takes one request at a time, and the player's clock may be running
    cutIn: send => {
      givingWay.state.abort();
      givingWay.dispatch(new AbortController());
      return ask(send);
    },
    isResting: rest.isOn
  };
};
