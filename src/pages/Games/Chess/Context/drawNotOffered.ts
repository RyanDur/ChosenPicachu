import {WhyNotTaken} from '../lichess';

const signInChanged = 'Your sign-in changed before Lichess took your draw offer. Offer it again.';

const reasons: Readonly<Record<WhyNotTaken, string>> = {
  refused: 'Lichess did not take your draw offer. The board will show how the game stands.',
  silent: 'Lichess did not answer, so your draw offer may not have been sent.',
  busy: 'Lichess is busy. Try again in a minute.',
  signedOut: signInChanged,
  signInEnded: signInChanged
};

export const drawNotOffered = {
  said: (why: WhyNotTaken): string => reasons[why],
  unheard: 'Lichess may not have passed on your draw offer. It takes one every ten moves.'
};
