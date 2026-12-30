import {Maybe, nothing, some} from '@ryandur/sand';

export type MissingGamesReason = 'busy' | 'silent';

export type GameListFailure = 'signedOut' | 'signInEnded' | MissingGamesReason;

export const gamesMissingFor: Record<GameListFailure, Maybe<MissingGamesReason>> = {
  signedOut: nothing(),
  signInEnded: nothing(),
  busy: some<MissingGamesReason>('busy'),
  silent: some<MissingGamesReason>('silent')
};
