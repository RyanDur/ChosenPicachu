import {GameActionFailure} from '@components/lichess';

const signInChanged = 'Your sign-in changed before Lichess took that move, so your piece is back where it was. '
  + 'Make the move again.';

const reasons: Readonly<Record<GameActionFailure, string>> = {
  refused: 'Lichess did not allow that move, so your piece is back where it was.',
  silent: 'Lichess did not answer, so your move may not have been played. If it was, the board will show it.',
  busy: 'Lichess is busy. Try again in a minute.',
  signedOut: signInChanged,
  signInEnded: signInChanged
};

export const moveFailures = {
  said: (why: GameActionFailure): string => reasons[why]
};
