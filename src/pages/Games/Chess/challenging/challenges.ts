import {Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {ChallengeNews, WhyNotSent} from '../lichess';

type Ready = {readonly type: 'ready'};

type Asking = {readonly type: 'asking'; readonly friend: string};

type Heard = {
  readonly type: 'heard';
  readonly friend: string;
  readonly news: ChallengeNews;
  readonly isAskedAgain: boolean;
};

type Sent = Ready | Asking | Heard;

type TurnedBack = 'noFriend' | 'ownName';

export type Challenge = {readonly player: string; readonly turnedBack: Maybe<TurnedBack>; readonly sent: Sent};

export type ChallengeChange =
  | {readonly type: 'asked'; readonly friend: string}
  | {readonly type: 'heard'; readonly news: ChallengeNews}
  | {readonly type: 'friendNotChosen'}
  | {readonly type: 'ownNameChosen'}
  | {readonly type: 'otherGameChosen'}
  | {readonly type: 'playerChanged'; readonly player: string};

const initial = (player: string): Challenge => ({player, turnedBack: nothing(), sent: {type: 'ready'}});

const isSamePlayer = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();

const isWaitingFor = (sent: Sent, friend: string): boolean => unions.someCaseOf(sent, 'type', {
  heard: (heard): boolean => heard.news.type === 'waiting' && isSamePlayer(heard.friend, friend)
}).orElse(false);

const askedOf = (sent: Sent, friend: string): Sent => unions.someCaseOf(sent, 'type', {
  heard: (heard): Sent => isWaitingFor(heard, friend) ? {...heard, isAskedAgain: true} : {type: 'asking', friend}
}).orElse({type: 'asking', friend});

const heardOf = (sent: Sent, news: ChallengeNews): Sent => unions.caseOf(sent, 'type', {
  ready: (ready): Sent => ready,
  asking: ({friend}): Sent => ({type: 'heard', friend, news, isAskedAgain: false}),
  heard: ({friend}): Sent => ({type: 'heard', friend, news, isAskedAgain: false})
});

const unlessAccepted = (sent: Sent): Sent => unions.someCaseOf(sent, 'type', {
  heard: (heard): Sent => unions.someCaseOf(heard.news, 'type', {accepted: (): Sent => heard}).orElse({type: 'ready'})
}).orElse({type: 'ready'});

const reduce = (challenge: Challenge, change: ChallengeChange): Challenge => unions.caseOf(change, 'type', {
  asked: ({friend}): Challenge => ({...challenge, turnedBack: nothing(), sent: askedOf(challenge.sent, friend)}),
  heard: ({news}): Challenge => ({...challenge, turnedBack: nothing(), sent: heardOf(challenge.sent, news)}),
  friendNotChosen: (): Challenge => ({...challenge, turnedBack: some<TurnedBack>('noFriend')}),
  ownNameChosen: (): Challenge => ({...challenge, turnedBack: some<TurnedBack>('ownName')}),
  otherGameChosen: (): Challenge => ({...challenge, turnedBack: nothing(), sent: unlessAccepted(challenge.sent)}),
  playerChanged: ({player}): Challenge => initial(player)
});

const isAsking = ({sent}: Challenge): boolean => sent.type === 'asking';

const isOwnName = ({player}: Challenge, friend: string): boolean => isSamePlayer(player, friend);

const sends = (challenge: Challenge, friend: string): boolean =>
  not(isAsking(challenge) || isWaitingFor(challenge.sent, friend));

const idAccepted = (sent: Sent): Maybe<string> => unions.someCaseOf(sent, 'type', {
  heard: ({news}): Maybe<string> => unions.someCaseOf(news, 'type', {accepted: ({id}): string => id})
}).mBind(accepted => accepted);

const gameAccepted = ({turnedBack, sent}: Challenge): Maybe<string> =>
  turnedBack.either(() => nothing(), () => idAccepted(sent));

const notSentSaid = (why: WhyNotSent, friend: string): string => {
  const sentences: Record<WhyNotSent, string> = {
    busy: 'Lichess is busy. Try again in a minute.',
    silent: `Lichess did not answer, so your challenge to ${friend} was not sent. Try again.`,
    refused: `${friend} is not accepting challenges.`,
    noSuchPlayer: `Lichess has no player named ${friend}.`,
    signInEnded: '',
    signedOut: ''
  };
  return sentences[why];
};

const heardSaid = ({friend, news, isAskedAgain}: Heard): string => unions.caseOf(news, 'type', {
  waiting: (): string => isAskedAgain
    ? `Your challenge to ${friend} is still waiting.`
    : `Sent to ${friend}. Waiting for them.`,
  accepted: (): string => `Sent to ${friend}. They accepted.`,
  declined: (): string => `Sent to ${friend}. They declined.`,
  canceled: (): string => `Sent to ${friend}. You canceled it on Lichess.`,
  lost: (): string =>
    `The connection to Lichess dropped, and that ends a challenge. Challenge ${friend} again to send another.`,
  notSent: ({why}): string => notSentSaid(why, friend)
});

const sentSaid = (sent: Sent): string => unions.caseOf(sent, 'type', {
  ready: (): string => '',
  asking: (): string => 'Asking Lichess to send your challenge.',
  heard: (heard): string => heardSaid(heard)
});

const turnedBackSaid: Record<TurnedBack, string> = {
  noFriend: 'Choose a friend first.',
  ownName: 'You can’t challenge yourself.'
};

const said = ({turnedBack, sent}: Challenge): string =>
  turnedBack.map(why => turnedBackSaid[why]).orElse(sentSaid(sent));

export const challenges = {
  initial,
  reduce,
  asked: (friend: string): ChallengeChange => ({type: 'asked', friend}),
  heard: (news: ChallengeNews): ChallengeChange => ({type: 'heard', news}),
  friendNotChosen: (): ChallengeChange => ({type: 'friendNotChosen'}),
  ownNameChosen: (): ChallengeChange => ({type: 'ownNameChosen'}),
  otherGameChosen: (): ChallengeChange => ({type: 'otherGameChosen'}),
  playerChanged: (player: string): ChallengeChange => ({type: 'playerChanged', player}),
  isAsking,
  isOwnName,
  sends,
  gameAccepted,
  said
};
