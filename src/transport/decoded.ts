import {Decoder} from 'schemawax';
import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import {HTTPError} from './httpError';

type BodyDecoder = {
  by: <T>(schema: Decoder<T>) => (body: unknown) => Result.Async<T, HTTPError>;
};

export const decoded: BodyDecoder = {
  by: schema => body =>
    maybe(schema.decode(body))
      .map(decodedBody => asyncSuccess(decodedBody))
      .orElse(asyncFailure(HTTPError.CANNOT_DECODE))
};
