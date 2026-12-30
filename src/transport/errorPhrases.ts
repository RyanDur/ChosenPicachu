import {HTTPError} from './httpError';

const phrases: Record<HTTPError, string> = {
  [HTTPError.NETWORK_ERROR]: 'could not be reached',
  [HTTPError.SERVER_ERROR]: 'is having trouble',
  [HTTPError.UNAUTHORIZED]: 'turned the request away',
  [HTTPError.FORBIDDEN]: 'turned the request away',
  [HTTPError.NOT_FOUND]: 'has nothing at that address',
  [HTTPError.TOO_MANY_REQUESTS]: 'is busy',
  [HTTPError.CANNOT_DECODE]: 'sent something unreadable',
  [HTTPError.JSON_BODY_ERROR]: 'sent something unreadable',
  [HTTPError.BAD_REQUEST]: 'failed',
  [HTTPError.UNKNOWN]: 'failed'
};

type ErrorPhrases = {
  with: (subject: string) => (error: HTTPError) => string;
};

export const errorPhrases: ErrorPhrases = {
  with: subject => error => `${subject} ${phrases[error]}`
};
