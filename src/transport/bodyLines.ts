import {asyncFailure, asyncResult, asyncSuccess, has, maybe, not, Result} from '@ryandur/sand';
import {HTTPError} from './HTTPError';
import type {UnreadBody} from './http';

type BodyLines = {
  each: (takes: (line: string) => void) => (body: UnreadBody) => Result.Async<void, HTTPError>;
};

const allTaken = (): Result.Async<void, HTTPError> => asyncSuccess(undefined);

export const bodyLines: BodyLines = {
  each: takes => body => {
    const decoder = new TextDecoder();
    const readOn = (
      reader: ReadableStreamDefaultReader<Uint8Array>, unfinished: string
    ): Result.Async<void, HTTPError> =>
      asyncResult(reader.read()).or(() => asyncFailure(HTTPError.NETWORK_ERROR)).mBind(({done, value}) => {
        const arrived = `${unfinished}${decoder.decode(value, {stream: not(done)})}`.split('\n');
        arrived.slice(0, -1).forEach(line => takes(line));
        const last = arrived[arrived.length - 1];
        if (not(done)) return readOn(reader, last);
        if (has(last)) takes(last);
        return allTaken();
      });
    return maybe(body).map(stream => readOn(stream.getReader(), '')).orElse(allTaken());
  }
};
