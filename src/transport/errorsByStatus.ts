import {HTTPError} from './httpError';

export const errorsByStatus: Partial<Record<number, HTTPError>> = {
  400: HTTPError.BAD_REQUEST,
  401: HTTPError.UNAUTHORIZED,
  403: HTTPError.FORBIDDEN,
  404: HTTPError.NOT_FOUND,
  429: HTTPError.TOO_MANY_REQUESTS,
  500: HTTPError.SERVER_ERROR
};
