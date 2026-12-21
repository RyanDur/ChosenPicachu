import {maybe} from '@ryandur/sand';
import {HTTPError} from '@transport';

export type WhyNotKnown = 'signInEnded' | 'busy' | 'silent' | 'unreadable';

const reasons: Partial<Record<HTTPError, WhyNotKnown>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.CANNOT_DECODE]: 'unreadable',
  [HTTPError.JSON_BODY_ERROR]: 'unreadable'
};

const from = (error: HTTPError): WhyNotKnown => maybe(reasons[error]).orElse('silent');

export const whyNotKnown = {from};
