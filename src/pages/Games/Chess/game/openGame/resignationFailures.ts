import {GameActionFailure} from '@components/lichess';

const signInChanged = 'Your sign-in changed before Lichess took your resignation. Resign again.';

const reasons: Readonly<Record<GameActionFailure, string>> = {
  refused: 'Lichess did not take your resignation. If the game has ended, the board will show it.',
  silent: 'Lichess did not answer, so you may not have resigned. If you did, the board will show it.',
  busy: 'Lichess is busy. Try again in a minute.',
  signedOut: signInChanged,
  signInEnded: signInChanged
};

export const resignationFailures = {
  said: (why: GameActionFailure): string => reasons[why]
};
