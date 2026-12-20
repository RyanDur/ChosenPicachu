import {Maybe, not, nothing} from '@ryandur/sand';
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

export type Challenge = {readonly player: string; readonly needsAFriend: boolean; readonly sent: Sent};

export type ChallengeChange =
  | {readonly type: 'asked'; readonly friend: string}
  | {readonly type: 'heard'; readonly news: ChallengeNews}
  | {readonly type: 'friendNotChosen'}
  | {readonly type: 'otherGameChosen'}
  | {readonly type: 'playerChanged'; readonly player: string};

const initial = (player: string): Challenge => ({player, needsAFriend: false, sent: {type: 'ready'}});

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

const unlessOver = (sent: Sent): Sent => unions.someCaseOf(sent, 'type', {
  heard: (heard): Sent => unions.someCaseOf(heard.news, 'type', {
    waiting: (): Sent => ({...heard, isAskedAgain: false}),
    accepted: (): Sent => heard
  }).orElse({type: 'ready'})
}).orElse(sent);

const reduce = (challenge: Challenge, change: ChallengeChange): Challenge => unions.caseOf(change, 'type', {
  asked: ({friend}): Challenge => ({...challenge, needsAFriend: false, sent: askedOf(challenge.sent, friend)}),
  heard: ({news}): Challenge => ({...challenge, needsAFriend: false, sent: heardOf(challenge.sent, news)}),
  friendNotChosen: (): Challenge => ({...challenge, needsAFriend: true}),
  otherGameChosen: (): Challenge => ({...challenge, needsAFriend: false, sent: unlessOver(challenge.sent)}),
  playerChanged: ({player}): Challenge => initial(player)
});

const isAsking = ({sent}: Challenge): boolean => sent.type === 'asking';

const sends = (challenge: Challenge, friend: string): boolean =>
  not(isAsking(challenge) || isWaitingFor(challenge.sent, friend));

const idAccepted = (sent: Sent): Maybe<string> => unions.someCaseOf(sent, 'type', {
  heard: ({news}): Maybe<string> => unions.someCaseOf(news, 'type', {accepted: ({id}): string => id})
}).mBind(accepted => accepted);

const gameAccepted = ({needsAFriend, sent}: Challenge): Maybe<string> => needsAFriend ? nothing() : idAccepted(sent);

const stoppedSaid = (friend: string): string =>
  `Lichess stopped answering, so this page can’t say whether ${friend} accepts. ` +
  'If they do, the game is listed in Your boards.';

const notSentSaid = (why: WhyNotSent, friend: string): string => {
  const sentences: Record<WhyNotSent, string> = {
    busy: 'Lichess is busy. Try again in a minute.',
    silent: stoppedSaid(friend),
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
  lost: (): string => stoppedSaid(friend),
  notSent: ({why}): string => notSentSaid(why, friend)
});

const sentSaid = (sent: Sent): string => unions.caseOf(sent, 'type', {
  ready: (): string => '',
  asking: (): string => 'Asking Lichess to send your challenge.',
  heard: (heard): string => heardSaid(heard)
});

const said = ({needsAFriend, sent}: Challenge): string => needsAFriend ? 'Choose a friend first.' : sentSaid(sent);

export const challenges = {
  initial,
  reduce,
  asked: (friend: string): ChallengeChange => ({type: 'asked', friend}),
  heard: (news: ChallengeNews): ChallengeChange => ({type: 'heard', news}),
  friendNotChosen: (): ChallengeChange => ({type: 'friendNotChosen'}),
  otherGameChosen: (): ChallengeChange => ({type: 'otherGameChosen'}),
  playerChanged: (player: string): ChallengeChange => ({type: 'playerChanged', player}),
  isAsking,
  sends,
  gameAccepted,
  said
};
