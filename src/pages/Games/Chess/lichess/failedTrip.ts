import {Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {approvalNotGiven} from './approvalNotGiven';
import type {Seat, Trip, WhySignedOut} from './playerSignIn';
import {signInNotKept} from './signInNotKept';

type Failed = {readonly trip: Trip; readonly seat: Seat; readonly why: WhySignedOut};

type WorthSaying = Exclude<WhySignedOut, 'signedOutMeanwhile'>;

const signInRefused = 'Lichess could not sign you in. Try again.';

const stillSignedOut: Record<WorthSaying, string> = {
  declined: 'You said no on Lichess, so you are still signed out.',
  silent: 'Lichess did not answer, so you are still signed out. Try again in a minute.',
  busy: 'Lichess is busy, so you are still signed out. Try again in a minute.',
  refused: signInRefused,
  anotherPlayer: approvalNotGiven.anotherPlayer,
  ...signInNotKept
};

const notSignedIn: Record<Exclude<WorthSaying, 'declined'>, string> = {
  silent: 'Lichess did not answer, so it did not sign you in. Try again in a minute.',
  busy: 'Lichess is busy, so it did not sign you in. Try again in a minute.',
  refused: signInRefused,
  anotherPlayer: approvalNotGiven.anotherPlayer,
  ...signInNotKept
};

const withSomeoneSignedIn: Record<Trip, (why: Exclude<WorthSaying, 'declined'>) => Maybe<string>> = {
  signIn: why => some(notSignedIn[why]),
  approval: why => some(approvalNotGiven[why]),
  notFromThisTab: nothing
};

const said = ({trip, seat, why}: Failed): Maybe<string> => {
  if (why === 'signedOutMeanwhile') return nothing();
  return unions.caseOf(seat, 'type', {
    signedOut: (): Maybe<string> => some(stillSignedOut[why]),
    justSignedOut: (): Maybe<string> => some(stillSignedOut[why]),
    signingIn: (): Maybe<string> => nothing(),
    signedIn: (): Maybe<string> => why === 'declined' ? nothing() : withSomeoneSignedIn[trip](why)
  });
};

export const failedTrip = {said};
