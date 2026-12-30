import type {ApprovalFailure} from '@components/lichess';
import type {DepartureFailure} from '@components/lichess/signIn';

export const approvalFailureText: Record<Exclude<ApprovalFailure, 'declined' | 'signedOutMeanwhile'> | DepartureFailure, string> = {
  silent: 'Lichess did not answer, so it has not approved this yet. Try again in a minute.',
  busy: 'Lichess is busy, so it has not approved this yet. Try again in a minute.',
  refused: 'Lichess could not approve this. Try again.',
  anotherPlayer: 'You approved this on Lichess as another player, so nothing has changed here. ' +
    'Try again with the account you use here.',
  blocked: 'This browser does not let this site keep the approval. You are still signed in as before.',
  full: 'This browser has no more room to keep the approval. Remove a game and try again.',
  insecure: 'Lichess can only approve this on a secure page, one whose address starts with https.'
};
