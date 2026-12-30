import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Clock} from '@components/chess/clock';
import type {LichessBrowser} from './lichessBrowser';
import {account, heldSignIn, SignInState, Permission, permissions, signInReturn, SignInReturn} from './signIn';
import {
  challenge, ChallengeNews, challengeAnswers, DeclineReason, AnswerFailure, ChallengeListNews, incomingChallenges
} from './challenges';
import {
  followedChat, ChatReadFailure, gameStream, GameNews, ChatLine, gameChat, Names, NamedLine
} from './followedGame';
import {
  FriendList, lichessFriends, FriendPresences, FriendListFailure, FollowFailure, PresenceFailure, lichessPlayers,
  RatedPlayers, SearchFailure
} from './otherPlayers';
import {minuteOfRest, requests} from './requestQueue';
import {gameActs, GameActs} from './gameActs';
import {playerAccess} from './playerAccess';
import {ColorChoice, sideToPlay} from './sideToPlay';
import {ReadFailure} from './readFailure';

export type FriendsPermission = 'given' | 'notGiven' | 'beingGiven';

const permissionIn = (
  signInState: SignInState, wanted: Permission
): FriendsPermission => unions.someCaseOf(signInState, {
  signedIn: ({who, isApproving}): FriendsPermission => {
    if (isApproving) return 'beingGiven';
    return permissions.include(who.permissions, wanted) ? 'given' : 'notGiven';
  }
}).orElse('notGiven');

type LichessAddresses = {readonly lichess: string; readonly returnTo: string};

export type ChallengeTerms = {
  readonly friend: string;
  readonly isListed: boolean;
  readonly color: ColorChoice;
  readonly clock?: Clock;
};

export type ShownGame = {readonly id: string; readonly shown: () => readonly ChatLine[]};

export type WaitingChat = {readonly id: string; readonly opponent: string};

type HeardIn = {readonly type: 'heardIn'; readonly tab: 'this' | 'another'};

export type ChallengeStreamNews = ChallengeListNews | HeardIn;

type ChatFollower = {
  readonly tell: (news: GameNews) => void;
  readonly id: string;
  readonly leaving: AbortSignal;
};

const isLast = (news: GameNews): boolean => unions.caseOf(news, {
  position: ({ending}): boolean => has(ending),
  chat: (): boolean => false,
  chatAskedFor: (): boolean => false,
  chatWithheld: (): boolean => false,
  fellBehind: (): boolean => false,
  followedBy: (): boolean => false,
  notFound: (): boolean => true,
  tooFast: (): boolean => true,
  notStandard: (): boolean => true,
  unreadable: (): boolean => true,
  signInEnded: (): boolean => true
});

export type PlayerActs = GameActs & {
  readonly followsGame: (game: ShownGame, tell: (news: GameNews) => void) => () => void;
  readonly readsWaitingChat: (chat: WaitingChat, tell: (news: GameNews) => void) => () => void;
  readonly hearsChallenges: (tell: (news: ChallengeStreamNews) => void) => () => void;
  readonly acceptsChallenge: (id: string) => Result.Async<void, AnswerFailure>;
  readonly declinesChallenge: (id: string, reason?: DeclineReason) => Result.Async<void, AnswerFailure>;
  readonly challengesFriend: (terms: ChallengeTerms, tell: (news: ChallengeNews) => void) => () => void;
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
};

export type PlayerSession = SignInReturn & {
  readonly subscribe: (changed: () => void) => () => void;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly onSignInEnded: (heard: () => void) => () => void;
  readonly now: () => SignInState;
  readonly signsOut: () => void;
  readonly signsOutToLeave: () => Result.Async<void, never>;
  readonly acts: PlayerActs;
};

export const playerSession = (
  browser: LichessBrowser, hearsOfStorage: (tell: () => void) => () => void, {lichess, returnTo}: LichessAddresses
): PlayerSession => {
  const rest = minuteOfRest();
  const lichessRequests = requests(rest);
  const held = heldSignIn(browser, hearsOfStorage, lichess);

  const access = playerAccess({held, locks: browser.navigator.locks});

  const isChildAccount = (): Result.Async<boolean, ReadFailure | 'signedOut'> =>
    access.reads<boolean, ReadFailure>(({token, isChildAccount: known}) => maybe(known).either(
      answer => asyncSuccess<boolean, ReadFailure>(answer),
      () => account.isChild({lichessRequests, lichess, token}).onSuccess(answer => {
        held.learned({token, isChildAccount: answer});
      })
    ));

  // Lichess leaves chat out of a child's game stream; its /chat answer does not check
  const readsChat = (
    {id, tell, leaving}: ChatFollower
  ): Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'> => isChildAccount()
    .onSuccess(isChild => {
      if (not(isChild || leaving.aborted)) tell({type: 'chatAskedFor'});
    })
    .mBind(isChild => isChild
      ? asyncFailure<ChatReadFailure | 'withheld', readonly NamedLine[]>('withheld')
      : access.reads<readonly NamedLine[], ReadFailure>(({token}) =>
        gameChat.read({lichessRequests, lichess, token, id, leaving})));

  const readsChatOnce = ({id, tell, leaving}: ChatFollower, names: Names): void => followedChat({
    reads: () => readsChat({id, tell, leaving}),
    tell: ({lines, ...news}) => tell({type: 'chat', lines: gameChat.between(names, lines), ...news}),
    withheld: () => tell({type: 'chatWithheld'}),
    leaving
  }).opened([]);

  return {
    subscribe: held.subscribe,
    onSignedOut: held.onSignedOut,
    onSignInEnded: held.onSignInEnded,
    now: held.now,
    ...signInReturn({held, browser, lichess, returnTo}),
    signsOut: held.signsOut,
    signsOutToLeave: held.signsOutToLeave,
    acts: {
      ...gameActs({access, crypto: browser.crypto, lichess, lichessRequests}),
      followsGame: (shownGame, tell) => access.follows<GameNews>({
        turnOf: () => `chess-game:${shownGame.id}`,
        inTab: tab => tell({type: 'followedBy', tab}),
        listens: ({token, name}, hears) => gameStream.listen({
          ...shownGame, lichess, token, player: name, rest,
          readsChat: leaving => readsChat({id: shownGame.id, tell: hears, leaving})
        }, hears),
        isLast,
        tell
      }),
      readsWaitingChat: ({id, opponent}, tell) => access.who().map(({name}) => {
        const leaving = new AbortController();
        readsChatOnce({id, tell, leaving: leaving.signal}, {player: name, opponent});
        return () => leaving.abort();
      }).orElse(() => undefined),
      hearsChallenges: tell => access.follows<ChallengeListNews>({
        turnOf: ({name}) => `chess-challenges:${name.toLowerCase()}`,
        inTab: tab => tell({type: 'heardIn', tab}),
        listens: ({token, name}, hears) => incomingChallenges.listen({lichess, token, player: name, rest}, hears),
        isLast: ({type}) => type === 'signInEnded',
        tell
      }),
      acceptsChallenge: id => access.sends<void, AnswerFailure>(({token}) =>
        challengeAnswers.accept({id, lichess, lichessRequests, token})),
      declinesChallenge: (id, reason) => access.sends<void, AnswerFailure>(({token}) =>
        challengeAnswers.decline({id, reason, lichess, lichessRequests, token})),
      challengesFriend: ({color, ...terms}, tell) => access.whileSignedIn(({token}, refused) =>
        challenge.send({
          ...terms, side: sideToPlay.from(color, browser.crypto), lichess, lichessRequests, token
        }, news => {
          if (news.type === 'notSent' && news.why === 'signInEnded') refused();
          tell(news);
        })
      ).either(letsGo => letsGo, () => {
        tell({type: 'notSent', why: 'signedOut'});
        return () => undefined;
      }),
      friendsPermission: wanted => permissionIn(held.now(), wanted),
      listsFriends: leaving => access.reads<FriendList, FriendListFailure>(({token}) =>
        lichessFriends.list({leaving, lichess, lichessRequests, token})),
      lastPlayedWith: (friend, leaving) => access.reads<Maybe<number>, ReadFailure>(({token, name}) =>
        lichessFriends.lastPlayedWith({friend, leaving, lichess, lichessRequests, token, name})),
      seesFriends: (names, leaving) => lichessFriends.see({names, leaving, lichess, lichessRequests}),
      findsPlayers: (term, leaving) => lichessPlayers.find({term, leaving, lichess, lichessRequests}),
      ratesPlayers: (names, leaving) => lichessPlayers.rate({names, leaving, lichess, lichessRequests}),
      followsPlayer: name => access.sends<void, FollowFailure>(({token}) =>
        lichessFriends.follow({name, lichess, lichessRequests, token}))
    }
  };
};
