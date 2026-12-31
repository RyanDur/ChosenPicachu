import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import type {ChallengeNews} from '@components/lichess/challenges';

type Ready = {readonly type: 'ready'};

type Asking = {readonly type: 'asking'; readonly friend: string};

export type Heard = {
  readonly type: 'heard';
  readonly friend: string;
  readonly news: ChallengeNews;
  readonly isAskedAgain: boolean;
};

export type ChallengeState = Ready | Asking | Heard;

export type NameRejection =
  | {readonly type: 'ownName'}
  | {readonly type: 'impossibleName'; readonly friend: string}
  | {readonly type: 'notInList'; readonly friend: string};

export type Challenge = {
  readonly player?: string;
  readonly turnedBack: Maybe<NameRejection>;
  readonly sent: ChallengeState;
  readonly letsGo: () => void;
};

type ChallengeChange =
  | {readonly type: 'asked'; readonly friend: string}
  | {readonly type: 'connected'; readonly letsGo: () => void}
  | {readonly type: 'heard'; readonly news: ChallengeNews}
  | {readonly type: 'ownNameChosen'}
  | {readonly type: 'impossibleNameChosen'; readonly friend: string}
  | {readonly type: 'unlistedFriendChosen'; readonly friend: string}
  | {readonly type: 'otherGameChosen'}
  | {readonly type: 'friendChosen'}
  | {readonly type: 'playerChanged'; readonly player?: string};

const unconnected = (): void => undefined;

const initial = (player?: string): Challenge => ({
  player, turnedBack: nothing(), sent: {type: 'ready'}, letsGo: unconnected
});

const isSamePlayer = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();

const isWaitingFor = (sent: ChallengeState, friend: string): boolean => unions.someCaseOf(sent, {
  heard: (heard): boolean => heard.news.type === 'waiting' && isSamePlayer(heard.friend, friend)
}).orElse(false);

const askedOf = (sent: ChallengeState, friend: string): ChallengeState => unions.someCaseOf(sent, {
  heard: (heard): ChallengeState =>
    isWaitingFor(heard, friend) ? {...heard, isAskedAgain: true} : {type: 'asking', friend}
}).orElse({type: 'asking', friend});

const heardOf = (sent: ChallengeState, news: ChallengeNews): ChallengeState => unions.caseOf(sent, {
  ready: (ready): ChallengeState => ready,
  asking: ({friend}): ChallengeState => ({type: 'heard', friend, news, isAskedAgain: false}),
  heard: ({friend}): ChallengeState => ({type: 'heard', friend, news, isAskedAgain: false})
});

const acceptedOrReady = (sent: ChallengeState): ChallengeState => unions.someCaseOf(sent, {
  heard: (heard): ChallengeState =>
    unions.someCaseOf(heard.news, {accepted: (): ChallengeState => heard}).orElse({type: 'ready'})
}).orElse({type: 'ready'});

const liveOrReady = (sent: ChallengeState): ChallengeState => unions.someCaseOf(sent, {
  asking: (asking): ChallengeState => asking,
  heard: (heard): ChallengeState => unions.someCaseOf(heard.news, {
    waiting: (): ChallengeState => heard,
    accepted: (): ChallengeState => heard
  }).orElse({type: 'ready'})
}).orElse({type: 'ready'});

const reduce = reducers.from<Challenge, ChallengeChange>({
  asked: (challenge, {friend}): Challenge =>
    ({...challenge, turnedBack: nothing(), sent: askedOf(challenge.sent, friend)}),
  connected: (challenge, {letsGo}): Challenge => ({...challenge, letsGo}),
  heard: (challenge, {news}): Challenge => ({...challenge, turnedBack: nothing(), sent: heardOf(challenge.sent, news)}),
  ownNameChosen: (challenge): Challenge => ({...challenge, turnedBack: some<NameRejection>({type: 'ownName'})}),
  impossibleNameChosen: (challenge, {friend}): Challenge =>
    ({...challenge, turnedBack: some<NameRejection>({type: 'impossibleName', friend})}),
  unlistedFriendChosen: (challenge, {friend}): Challenge =>
    ({...challenge, turnedBack: some<NameRejection>({type: 'notInList', friend})}),
  otherGameChosen: (challenge): Challenge =>
    ({...challenge, turnedBack: nothing(), sent: acceptedOrReady(challenge.sent), letsGo: unconnected}),
  friendChosen: (challenge): Challenge => ({...challenge, turnedBack: nothing(), sent: liveOrReady(challenge.sent)}),
  playerChanged: (_, {player}): Challenge => initial(player)
});

const isAsking = ({sent}: Challenge): boolean => sent.type === 'asking';

const isOwnName = ({player}: Challenge, friend: string): boolean =>
  maybe(player).map(name => isSamePlayer(name, friend)).orElse(false);

const lichessName = /^[A-Za-z0-9_-]{2,30}$/;

// Lichess's challenge API has routes of its own at a player's place in the path, /api/challenge/ai and /open
const challengeRoutes = ['ai', 'open'];

const isPlayerName = (friend: string): boolean =>
  lichessName.test(friend) && not(challengeRoutes.includes(friend.toLowerCase()));

const sends = (challenge: Challenge, friend: string): boolean =>
  not(isAsking(challenge) || isWaitingFor(challenge.sent, friend));

const idAccepted = (sent: ChallengeState): Maybe<string> => unions.someCaseOf(sent, {
  heard: ({news}): Maybe<string> => unions.someCaseOf(news, {accepted: ({id}): string => id})
}).mBind(accepted => accepted);

const gameAccepted = ({turnedBack, sent}: Challenge): Maybe<string> =>
  turnedBack.either(() => nothing(), () => idAccepted(sent));

const change = actions.creatorsOf<ChallengeChange>();

export const challenges = {
  initial,
  reduce,
  asked: change('asked'),
  connected: change('connected'),
  heard: change('heard'),
  ownNameChosen: change('ownNameChosen'),
  impossibleNameChosen: change('impossibleNameChosen'),
  unlistedFriendChosen: change('unlistedFriendChosen'),
  otherGameChosen: change('otherGameChosen'),
  friendChosen: change('friendChosen'),
  playerChanged: change('playerChanged'),
  isAsking,
  isOwnName,
  isPlayerName,
  sends,
  gameAccepted
};
