import {Maybe, nothing, some} from '@ryandur/sand';

export type WhyMissing = 'busy' | 'silent';

export type WhyNotListed = 'signedOut' | 'signInEnded' | WhyMissing;

export const gamesMissingFor: Record<WhyNotListed, Maybe<WhyMissing>> = {
  signedOut: nothing(),
  signInEnded: nothing(),
  busy: some<WhyMissing>('busy'),
  silent: some<WhyMissing>('silent')
};
