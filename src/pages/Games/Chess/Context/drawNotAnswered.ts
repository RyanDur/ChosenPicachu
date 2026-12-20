import {WhyNotTaken} from '../lichess';

const signInChanged = 'Your sign-in changed before Lichess took your answer on the draw. Answer again.';

const reasons: Readonly<Record<WhyNotTaken, string>> = {
  refused: 'Lichess did not take your answer on the draw. The board will show how the game stands.',
  silent: 'Lichess did not answer, so your answer may not have been sent.',
  busy: 'Lichess is busy. Try again in a minute.',
  signedOut: signInChanged,
  signInEnded: signInChanged
};

export const drawNotAnswered = {
  said: (why: WhyNotTaken): string => reasons[why],
  unheard: 'Lichess may not have taken your answer on the draw. Answer again.'
};
