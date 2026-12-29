import {createContext, ReactNode} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {ChallengeNews} from './challenge';
import {DeclineReason, WhyNotAnswered} from './challengeAnswers';
import {WhyNotStarted, WhyNotTaken} from './onlineGame';
import {GameNews} from './gameStream';
import {FriendsListed, NowByName, WhyNoFriends, WhyNotFollowed, WhyNotSeen} from './friendsOnLichess';
import {WhyNotListed} from './gamesMissingFor';
import {GamesListed} from './gamesOnLichess';
import {KeptSignIn} from './keptSignIn';
import {
  ChallengesHeard, ChatAsked, FriendAsked, FriendsPermission, GameAsked, GameFollowed, LineSaid, MoveMade,
  PlayersGame
} from './playerSignIn';
import {Permission} from './permissions';
import {RatedByName, WhyNotFound} from './playersOnLichess';
import {WhyNotLeft} from './roundTrip';
import {WhyNotKnown} from './whyNotKnown';

type Who = Pick<KeptSignIn, 'name' | 'kept'>;

export type LichessPlayer = {
  readonly signedInAs: () => Maybe<string>;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly whenSignedIn: (show: (who: Who) => ReactNode) => ReactNode;
  readonly whenSigningIn: (show: () => ReactNode) => ReactNode;
  readonly whenSignedOut: (show: (signedOut: {readonly justNow: boolean}) => ReactNode) => ReactNode;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, WhyNotLeft>;
  readonly startsComputerGame: (asked: GameAsked) => Result.Async<PlayersGame, WhyNotStarted>;
  readonly playsMove: (made: MoveMade) => Result.Async<void, WhyNotTaken>;
  readonly resignsGame: (id: string) => Result.Async<void, WhyNotTaken>;
  readonly agreesToADraw: (id: string) => Result.Async<void, WhyNotTaken>;
  readonly declinesADraw: (id: string) => Result.Async<void, WhyNotTaken>;
  readonly saysInTheGame: (said: LineSaid) => Result.Async<void, WhyNotTaken>;
  readonly followsGame: (followed: GameFollowed, tell: (news: GameNews) => void) => () => void;
  readonly readsChatWhileWaiting: (asked: ChatAsked, tell: (news: GameNews) => void) => () => void;
  readonly hearsChallenges: (tell: (news: ChallengesHeard) => void) => () => void;
  readonly acceptsChallenge: (id: string) => Result.Async<void, WhyNotAnswered>;
  readonly declinesChallenge: (id: string, reason?: DeclineReason) => Result.Async<void, WhyNotAnswered>;
  readonly challengesAFriend: (asked: FriendAsked, tell: (news: ChallengeNews) => void) => () => void;
  readonly listsGames: (leaving: AbortSignal) => Result.Async<GamesListed, WhyNotListed>;
  readonly friendsPermission: (wanted: Permission) => FriendsPermission;
  readonly listsFriends: (leaving: AbortSignal) => Result.Async<FriendsListed, WhyNoFriends | 'signedOut'>;
  readonly lastPlayedWith: (
    friend: string, leaving: AbortSignal
  ) => Result.Async<Maybe<number>, WhyNotKnown | 'signedOut'>;
  readonly seesFriends: (names: readonly string[], leaving: AbortSignal) => Result.Async<NowByName, WhyNotSeen>;
  readonly findsPlayers: (term: string, leaving: AbortSignal) => Result.Async<readonly string[], WhyNotFound>;
  readonly ratesPlayers: (names: readonly string[], leaving: AbortSignal) => Result.Async<RatedByName, WhyNotFound>;
  readonly followsPlayer: (name: string) => Result.Async<void, WhyNotFollowed | 'signedOut'>;
  readonly signsOut: () => void;
  readonly signsOutOfBoth: () => void;
};

export const PlayerContext = createContext<LichessPlayer>({
  signedInAs: nothing,
  onSignedOut: () => () => undefined,
  whenSignedIn: () => null,
  whenSigningIn: () => null,
  whenSignedOut: show => show({justNow: false}),
  leavesForLichess: () => asyncFailure('blocked'),
  startsComputerGame: () => asyncFailure('signedOut'),
  playsMove: () => asyncFailure('signedOut'),
  resignsGame: () => asyncFailure('signedOut'),
  agreesToADraw: () => asyncFailure('signedOut'),
  declinesADraw: () => asyncFailure('signedOut'),
  saysInTheGame: () => asyncFailure('signedOut'),
  followsGame: () => () => undefined,
  readsChatWhileWaiting: () => () => undefined,
  hearsChallenges: () => () => undefined,
  acceptsChallenge: () => asyncFailure('signedOut'),
  declinesChallenge: () => asyncFailure('signedOut'),
  challengesAFriend: () => () => undefined,
  listsGames: () => asyncFailure('signedOut'),
  friendsPermission: () => 'notGiven',
  listsFriends: () => asyncFailure('signedOut'),
  lastPlayedWith: () => asyncFailure('signedOut'),
  seesFriends: () => asyncFailure('silent'),
  findsPlayers: () => asyncFailure('silent'),
  ratesPlayers: () => asyncFailure('silent'),
  followsPlayer: () => asyncFailure('signedOut'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
