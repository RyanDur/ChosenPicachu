import {createContext, ReactNode} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {ChallengeNews, DeclineReason, AnswerFailure} from './challenges';
import {StartFailure, GameActionFailure} from './onlineGame';
import {GameNews} from './followedGame';
import {
  FriendList, FriendPresences, FriendListFailure, FollowFailure, PresenceFailure, RatedPlayers, SearchFailure
} from './otherPlayers';
import {GameListFailure, GameList} from './listedGames';
import {KeptSignIn, Permission, DepartureFailure} from './signIn';
import {
  ChallengeStreamNews, WaitingChat, ChallengeTerms, FriendsPermission, ComputerGameTerms, ShownGame, PlayersLine,
  PlayersMove, PlayersGame
} from './playerSession';
import {ReadFailure} from './readFailure';

type PlayerIdentity = Pick<KeptSignIn, 'name' | 'kept'>;

export type LichessPlayer = {
  readonly signedInAs: () => Maybe<string>;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly whenSignedIn: (show: (who: PlayerIdentity) => ReactNode) => ReactNode;
  readonly whenSigningIn: (show: () => ReactNode) => ReactNode;
  readonly whenSignedOut: (show: (signedOut: {readonly justNow: boolean}) => ReactNode) => ReactNode;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, DepartureFailure>;
  readonly startsComputerGame: (terms: ComputerGameTerms) => Result.Async<PlayersGame, StartFailure>;
  readonly playsMove: (move: PlayersMove) => Result.Async<void, GameActionFailure>;
  readonly resignsGame: (id: string) => Result.Async<void, GameActionFailure>;
  readonly agreesToADraw: (id: string) => Result.Async<void, GameActionFailure>;
  readonly declinesADraw: (id: string) => Result.Async<void, GameActionFailure>;
  readonly saysInTheGame: (line: PlayersLine) => Result.Async<void, GameActionFailure>;
  readonly followsGame: (game: ShownGame, tell: (news: GameNews) => void) => () => void;
  readonly readsChatWhileWaiting: (chat: WaitingChat, tell: (news: GameNews) => void) => () => void;
  readonly hearsChallenges: (tell: (news: ChallengeStreamNews) => void) => () => void;
  readonly acceptsChallenge: (id: string) => Result.Async<void, AnswerFailure>;
  readonly declinesChallenge: (id: string, reason?: DeclineReason) => Result.Async<void, AnswerFailure>;
  readonly challengesAFriend: (terms: ChallengeTerms, tell: (news: ChallengeNews) => void) => () => void;
  readonly listsGames: (leaving: AbortSignal) => Result.Async<GameList, GameListFailure>;
  readonly friendsPermission: (wanted: Permission) => FriendsPermission;
  readonly listsFriends: (leaving: AbortSignal) => Result.Async<FriendList, FriendListFailure | 'signedOut'>;
  readonly lastPlayedWith: (
    friend: string, leaving: AbortSignal
  ) => Result.Async<Maybe<number>, ReadFailure | 'signedOut'>;
  readonly seesFriends: (
    names: readonly string[], leaving: AbortSignal
  ) => Result.Async<FriendPresences, PresenceFailure>;
  readonly findsPlayers: (term: string, leaving: AbortSignal) => Result.Async<readonly string[], SearchFailure>;
  readonly ratesPlayers: (names: readonly string[], leaving: AbortSignal) => Result.Async<RatedPlayers, SearchFailure>;
  readonly followsPlayer: (name: string) => Result.Async<void, FollowFailure | 'signedOut'>;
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
