import {Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {approvalNotGiven} from './approvalNotGiven';
import type {Seat, TripFailed, WhyNotSignedIn, WhySignedOut} from './playerSignIn';
import {signInNotKept} from './signInNotKept';

type Failed = TripFailed & {readonly seat: Seat};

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

const notSignedIn: Record<Exclude<WhyNotSignedIn, 'declined' | 'signedOutMeanwhile'>, string> = {
  silent: 'Lichess did not answer, so it did not sign you in. Try again in a minute.',
  busy: 'Lichess is busy, so it did not sign you in. Try again in a minute.',
  refused: signInRefused,
  ...signInNotKept
};

const besideSomeone = (failed: TripFailed): Maybe<string> => unions.caseOf(failed, 'trip', {
  signIn: ({why}): Maybe<string> => why === 'declined' || why === 'signedOutMeanwhile'
    ? nothing() : some(notSignedIn[why]),
  approval: ({why}): Maybe<string> => why === 'declined' || why === 'signedOutMeanwhile'
    ? nothing() : some(approvalNotGiven[why]),
  notFromThisTab: (): Maybe<string> => nothing()
});

const stillSignedOutAfter = (why: WhySignedOut): Maybe<string> =>
  why === 'signedOutMeanwhile' ? nothing() : some(stillSignedOut[why]);

const said = (failed: Failed): Maybe<string> => unions.caseOf(failed.seat, 'type', {
  signedOut: (): Maybe<string> => stillSignedOutAfter(failed.why),
  justSignedOut: (): Maybe<string> => stillSignedOutAfter(failed.why),
  signingIn: (): Maybe<string> => nothing(),
  signedIn: (): Maybe<string> => besideSomeone(failed)
});

export const failedTrip = {said};
