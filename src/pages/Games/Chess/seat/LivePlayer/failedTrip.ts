import {Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {TripFailure, SignInFailure, ApprovalFailure} from '@components/lichess/signIn';
import {approvalFailureText} from '../approvalFailureText';
import {signInKeepFailureText} from '../signInKeepFailureText';

type FailedTrip = TripFailure & {readonly isSignedIn: boolean};

type AnnouncedReason = Exclude<ApprovalFailure, 'signedOutMeanwhile'>;

const signInRefused = 'Lichess could not sign you in. Try again.';

const stillSignedOut: Record<AnnouncedReason, string> = {
  declined: 'You said no on Lichess, so you are still signed out.',
  silent: 'Lichess did not answer, so you are still signed out. Try again in a minute.',
  busy: 'Lichess is busy, so you are still signed out. Try again in a minute.',
  refused: signInRefused,
  anotherPlayer: approvalFailureText.anotherPlayer,
  ...signInKeepFailureText
};

const notSignedIn: Record<Exclude<SignInFailure, 'declined' | 'signedOutMeanwhile'>, string> = {
  silent: 'Lichess did not answer, so it did not sign you in. Try again in a minute.',
  busy: 'Lichess is busy, so it did not sign you in. Try again in a minute.',
  refused: signInRefused,
  ...signInKeepFailureText
};

const besideSomeone = (failed: TripFailure): Maybe<string> => unions.caseOf(failed, {
  signIn: ({why}): Maybe<string> => why === 'declined' || why === 'signedOutMeanwhile'
    ? nothing() : some(notSignedIn[why]),
  approval: ({why}): Maybe<string> => why === 'declined' || why === 'signedOutMeanwhile'
    ? nothing() : some(approvalFailureText[why]),
  notFromThisTab: (): Maybe<string> => nothing()
});

const stillSignedOutAfter = (why: ApprovalFailure): Maybe<string> =>
  why === 'signedOutMeanwhile' ? nothing() : some(stillSignedOut[why]);

const said = (failed: FailedTrip): Maybe<string> =>
  failed.isSignedIn ? besideSomeone(failed) : stillSignedOutAfter(failed.why);

export const failedTrip = {
  tells: (failed: FailedTrip, say: (sentence: string) => void): void => {
    said(failed).map(say);
  }
};
