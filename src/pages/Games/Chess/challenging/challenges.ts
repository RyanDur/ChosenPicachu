import {Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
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

type TurnedBack =
  | {readonly type: 'noFriend'}
  | {readonly type: 'ownName'}
  | {readonly type: 'notAPlayersName'; readonly friend: string}
  | {readonly type: 'notInTheList'; readonly friend: string};

export type Challenge = {readonly player: string; readonly turnedBack: Maybe<TurnedBack>; readonly sent: Sent};

export type ChallengeChange =
  | {readonly type: 'asked'; readonly friend: string}
  | {readonly type: 'heard'; readonly news: ChallengeNews}
  | {readonly type: 'friendNotChosen'}
  | {readonly type: 'ownNameChosen'}
  | {readonly type: 'notAPlayersName'; readonly friend: string}
  | {readonly type: 'notInTheList'; readonly friend: string}
  | {readonly type: 'otherGameChosen'}
  | {readonly type: 'friendChosen'}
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

const unlessOver = (sent: Sent): Sent => unions.someCaseOf(sent, 'type', {
  asking: (asking): Sent => asking,
  heard: (heard): Sent => unions.someCaseOf(heard.news, 'type', {
    waiting: (): Sent => heard,
    accepted: (): Sent => heard
  }).orElse({type: 'ready'})
}).orElse({type: 'ready'});

const reduce = reducers.from<Challenge, ChallengeChange>({
  asked: (challenge, {friend}): Challenge =>
    ({...challenge, turnedBack: nothing(), sent: askedOf(challenge.sent, friend)}),
  heard: (challenge, {news}): Challenge => ({...challenge, turnedBack: nothing(), sent: heardOf(challenge.sent, news)}),
  friendNotChosen: (challenge): Challenge => ({...challenge, turnedBack: some<TurnedBack>({type: 'noFriend'})}),
  ownNameChosen: (challenge): Challenge => ({...challenge, turnedBack: some<TurnedBack>({type: 'ownName'})}),
  notAPlayersName: (challenge, {friend}): Challenge =>
    ({...challenge, turnedBack: some<TurnedBack>({type: 'notAPlayersName', friend})}),
  notInTheList: (challenge, {friend}): Challenge =>
    ({...challenge, turnedBack: some<TurnedBack>({type: 'notInTheList', friend})}),
  otherGameChosen: (challenge): Challenge =>
    ({...challenge, turnedBack: nothing(), sent: unlessAccepted(challenge.sent)}),
  friendChosen: (challenge): Challenge => ({...challenge, turnedBack: nothing(), sent: unlessOver(challenge.sent)}),
  playerChanged: (_, {player}): Challenge => initial(player)
});

const isAsking = ({sent}: Challenge): boolean => sent.type === 'asking';

const isOwnName = ({player}: Challenge, friend: string): boolean => isSamePlayer(player, friend);

const lichessName = /^[A-Za-z0-9_-]{2,30}$/;

// Lichess's challenge API has routes of its own at a player's place in the path, /api/challenge/ai and /open
const challengeRoutes = ['ai', 'open'];

const isAPlayersName = (friend: string): boolean =>
  lichessName.test(friend) && not(challengeRoutes.includes(friend.toLowerCase()));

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

const turnedBackSaid = (turnedBack: TurnedBack): string => unions.caseOf(turnedBack, 'type', {
  noFriend: (): string => 'Choose a friend first.',
  ownName: (): string => 'You can’t challenge yourself.',
  notAPlayersName: ({friend}): string => notSentSaid('noSuchPlayer', friend),
  notInTheList: ({friend}): string => `${friend} is not in your list. Follow them on the Friends tab first.`
});

const said = ({turnedBack, sent}: Challenge): string => turnedBack.map(turnedBackSaid).orElse(sentSaid(sent));

export const challenges = {
  initial,
  reduce,
  asked: (friend: string): ChallengeChange => ({type: 'asked', friend}),
  heard: (news: ChallengeNews): ChallengeChange => ({type: 'heard', news}),
  friendNotChosen: (): ChallengeChange => ({type: 'friendNotChosen'}),
  ownNameChosen: (): ChallengeChange => ({type: 'ownNameChosen'}),
  notAPlayersName: (friend: string): ChallengeChange => ({type: 'notAPlayersName', friend}),
  notInTheList: (friend: string): ChallengeChange => ({type: 'notInTheList', friend}),
  otherGameChosen: (): ChallengeChange => ({type: 'otherGameChosen'}),
  friendChosen: (): ChallengeChange => ({type: 'friendChosen'}),
  playerChanged: (player: string): ChallengeChange => ({type: 'playerChanged', player}),
  isAsking,
  isOwnName,
  isAPlayersName,
  sends,
  gameAccepted,
  said
};
