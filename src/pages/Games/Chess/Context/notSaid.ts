import {WhyNotSaid} from './saying';

const signInChanged = 'Your sign-in changed before Lichess took your message. Send it again.';

const reasons: Readonly<Record<WhyNotSaid, string>> = {
  unheard: 'Lichess may not have passed on your message. It leaves out one much like your last two.',
  silent: 'Lichess did not answer, so your message may not have been sent.',
  busy: 'Lichess is busy. Try again in a minute.',
  refused: 'Lichess did not take your message.',
  signedOut: signInChanged,
  signInEnded: signInChanged
};

export const notSaid = {
  said: (why: WhyNotSaid): string => reasons[why]
};
