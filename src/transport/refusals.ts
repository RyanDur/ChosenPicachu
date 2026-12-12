import {HTTPError} from './HTTPError';

export const refusals: Partial<Record<number, HTTPError>> = {
  401: HTTPError.FORBIDDEN,
  403: HTTPError.FORBIDDEN,
  404: HTTPError.NOT_FOUND,
  500: HTTPError.SERVER_ERROR
};
