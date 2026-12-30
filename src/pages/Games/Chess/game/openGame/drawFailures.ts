import {GameActionFailure} from '@components/lichess';
import {DrawRequest, UnheardRequest} from '../draws';

const busy = 'Lichess is busy. Try again in a minute.';

const offerSignInChanged = 'Your sign-in changed before Lichess took your draw offer. Offer it again.';

const answerSignInChanged = 'Your sign-in changed before Lichess took your answer on the draw. Answer again.';

const answering: Readonly<Record<GameActionFailure, string>> = {
  refused: 'Lichess did not take your answer on the draw. The board will show how the game stands.',
  silent: 'Lichess did not answer, so your answer may not have been sent.',
  busy,
  signedOut: answerSignInChanged,
  signInEnded: answerSignInChanged
};

const notTaken: Readonly<Record<DrawRequest, Readonly<Record<GameActionFailure, string>>>> = {
  offering: {
    refused: 'Lichess did not take your draw offer. The board will show how the game stands.',
    silent: 'Lichess did not answer, so your draw offer may not have been sent.',
    busy,
    signedOut: offerSignInChanged,
    signInEnded: offerSignInChanged
  },
  accepting: answering,
  declining: answering
};

const unheard: Readonly<Record<UnheardRequest, string>> = {
  offered: 'Lichess may not have passed on your draw offer. It takes one every ten moves.',
  accepted: 'Lichess may not have taken your answer on the draw. Answer again.'
};

export const drawFailures = {
  said: (asked: DrawRequest, why: GameActionFailure): string => notTaken[asked][why],
  unheardSaid: (asked: UnheardRequest): string => unheard[asked]
};
