import {unions} from '@components/unions';
import type {ChallengeFailure} from '@components/lichess/challenges';
import type {Challenge, ChallengeState, Heard, NameRejection} from './challenges';

const notSentSaid = (why: ChallengeFailure, friend: string): string => {
  const sentences: Record<ChallengeFailure, string> = {
    busy: 'Lichess is limiting requests from you, and your challenge was not sent. Try again later.',
    silent: `Lichess did not answer, so your challenge to ${friend} was not sent. Try again.`,
    refused: `${friend} is not accepting challenges.`,
    noSuchPlayer: `Lichess has no player named ${friend}.`,
    signInEnded: '',
    signedOut: ''
  };
  return sentences[why];
};

const heardSaid = ({friend, news, isAskedAgain}: Heard): string => unions.caseOf(news, {
  waiting: (): string => isAskedAgain
    ? `Your challenge to ${friend} is still waiting.`
    : `Sent to ${friend}. Waiting for them.`,
  accepted: (): string => `Sent to ${friend}. They accepted.`,
  declined: (): string => `Sent to ${friend}. They declined.`,
  canceled: (): string => `Sent to ${friend}. You canceled it on Lichess.`,
  lost: (): string => `The connection to Lichess dropped, so this page won’t hear ${friend}’s answer. `
    + 'They may still accept. Reload the page to look for the game in Boards.',
  notSent: ({why}): string => notSentSaid(why, friend)
});

const sentSaid = (sent: ChallengeState): string => unions.caseOf(sent, {
  ready: (): string => '',
  asking: (): string => 'Asking Lichess to send your challenge.',
  heard: (heard): string => heardSaid(heard)
});

const turnedBackSaid = (turnedBack: NameRejection): string => unions.caseOf(turnedBack, {
  ownName: (): string => 'You can’t challenge yourself.',
  impossibleName: ({friend}): string => notSentSaid('noSuchPlayer', friend),
  notInList: ({friend}): string => `${friend} is not in your list. Follow them on the Friends tab first.`
});

const of = ({turnedBack, sent}: Challenge): string => turnedBack.map(turnedBackSaid).orElse(sentSaid(sent));

export const challengeWords = {of};
