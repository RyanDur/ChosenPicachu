import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Clock} from '@components/chess/clock';
import {Move} from '@components/chess';
import type {LichessBrowser} from './lichessBrowser';
import {
  account, heldSignIn, SignInState, KeptSignIn, Permission, permissions, signInReturn, SignInReturn
} from './signIn';
import {
  challenge, ChallengeNews, challengeAnswers, DeclineReason, AnswerFailure, ChallengeListNews, incomingChallenges
} from './challenges';
import {onlineGame, StartedGame, StartFailure, GameActionFailure} from './onlineGame';
import {followedChat, ChatReadFailure, gameStream, GameNews, ChatLine, gameChat, Names, NamedLine} from './followedGame';
import {
  FriendList, lichessFriends, FriendPresences, FriendListFailure, FollowFailure, PresenceFailure, lichessPlayers,
  RatedPlayers, SearchFailure
} from './otherPlayers';
import {GameListFailure, lichessGames, GameList} from './listedGames';
import {minuteOfRest, requests} from './requestQueue';
import {streamTab} from './streamTab';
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

export type ComputerGameTerms = {readonly level: number; readonly color: ColorChoice; readonly clock?: Clock};

export type ChallengeTerms = {
  readonly friend: string;
  readonly isListed: boolean;
  readonly color: ColorChoice;
  readonly clock?: Clock;
};

export type PlayersMove = {readonly id: string; readonly move: Move};

export type PlayersLine = {readonly id: string; readonly words: string};

export type PlayersGame = StartedGame & {readonly player: string};

export type ShownGame = {readonly id: string; readonly shown: () => readonly ChatLine[]};

export type WaitingChat = {readonly id: string; readonly opponent: string};

type SignInLapse = 'signedOut' | 'signInEnded';

type HeardIn = {readonly type: 'heardIn'; readonly tab: 'this' | 'another'};

export type ChallengeStreamNews = ChallengeListNews | HeardIn;

type Subscription<News> = {
  readonly listens: (who: KeptSignIn, hears: (news: News) => void) => () => void;
  readonly isLast: (news: News) => boolean;
  readonly tell: (news: News) => void;
  readonly stopping: AbortSignal;
  readonly noMoreComes: () => void;
};

type ChatFollower = Pick<Subscription<GameNews>, 'tell'> & {
  readonly id: string;
  readonly leaving: AbortSignal;
};

type QueuedSubscription<News> = Pick<Subscription<News>, 'listens' | 'isLast' | 'tell'> & {
  readonly turnOf: (who: KeptSignIn) => string;
  readonly inTab: (tab: 'this' | 'another') => void;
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

export type PlayerActs = {
  readonly startsComputerGame: (terms: ComputerGameTerms) => Result.Async<PlayersGame, StartFailure>;
  readonly playsMove: (move: PlayersMove) => Result.Async<void, GameActionFailure>;
  readonly resignsGame: (id: string) => Result.Async<void, GameActionFailure>;
  readonly agreesToDraw: (id: string) => Result.Async<void, GameActionFailure>;
  readonly declinesDraw: (id: string) => Result.Async<void, GameActionFailure>;
  readonly saysInGame: (line: PlayersLine) => Result.Async<void, GameActionFailure>;
  readonly followsGame: (game: ShownGame, tell: (news: GameNews) => void) => () => void;
  readonly readsWaitingChat: (chat: WaitingChat, tell: (news: GameNews) => void) => () => void;
  readonly hearsChallenges: (tell: (news: ChallengeStreamNews) => void) => () => void;
  readonly acceptsChallenge: (id: string) => Result.Async<void, AnswerFailure>;
  readonly declinesChallenge: (id: string, reason?: DeclineReason) => Result.Async<void, AnswerFailure>;
  readonly challengesFriend: (terms: ChallengeTerms, tell: (news: ChallengeNews) => void) => () => void;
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

  const signedInAgain = ({name, token}: KeptSignIn): Maybe<KeptSignIn> =>
    unions.someCaseOf(held.now(), {signedIn: ({who}): KeptSignIn => who})
      .mBind(who => maybe(who.name === name && who.token !== token ? who : undefined));

  const followsAs = <News extends {readonly type: string}>(who: KeptSignIn, subscription: Subscription<News>): void => {
    const {listens, isLast, tell, stopping, noMoreComes} = subscription;
    const hears = (news: News): void => {
      tell(news);
      if (isLast(news)) noMoreComes();
    };
    const stops = listens(who, news => {
      if (news.type !== 'signInEnded') return hears(news);
      held.refused(who.token);
      signedInAgain(who).either(again => followsAs(again, subscription), () => hears(news));
    });
    stopping.addEventListener('abort', stops);
  };

  const followsInTurn = <News extends {readonly type: string}>(
    {turnOf, inTab, ...subscription}: QueuedSubscription<News>
  ): () => void => unions.someCaseOf(held.now(), {
    signedIn: ({who}): () => void => streamTab.follows({locks: browser.navigator.locks, name: turnOf(who)}, {
      follow: noMoreComes => {
        const leaving = new AbortController();
        inTab('this');
        followsAs(who, {...subscription, stopping: leaving.signal, noMoreComes});
        return () => leaving.abort();
      },
      waits: () => inTab('another')
    })
  }).orElse(() => undefined);

  const asPlayer = <T, Why>(
    asks: (who: KeptSignIn) => Result.Async<T, Why | SignInLapse>
  ): Result.Async<T, Why | SignInLapse> => unions.someCaseOf(held.now(), {
    signedIn: ({who}): Result.Async<T, Why | SignInLapse> => asks(who).onFailure(why => {
      if (why === 'signInEnded') held.refused(who.token);
    })
  }).orElse(asyncFailure<Why | SignInLapse, T>('signedOut'));

  const readsAsPlayer = <T, Why>(
    asks: (who: KeptSignIn) => Result.Async<T, Why | SignInLapse>
  ): Result.Async<T, Why | SignInLapse> => {
    const readsAs = (who: KeptSignIn): Result.Async<T, Why | SignInLapse> => asks(who).or(why => {
      if (why !== 'signInEnded') return asyncFailure<Why | SignInLapse, T>(why);
      held.refused(who.token);
      return signedInAgain(who).map(readsAs).orElse(asyncFailure<Why | SignInLapse, T>(why));
    });
    return asPlayer<T, Why>(readsAs);
  };

  const isStillSignedIn = ({name}: KeptSignIn): boolean => unions.someCaseOf(held.now(), {
    signedIn: ({who}): boolean => who.name === name
  }).orElse(false);

  const challengesAs = (
    who: KeptSignIn,
    {color, ...terms}: ChallengeTerms,
    tell: (news: ChallengeNews) => void
  ): () => void => {
    const side = sideToPlay.from(color, browser.crypto);
    const letsGo = challenge.send({...terms, side, lichess, lichessRequests, token: who.token}, news => {
      if (news.type === 'notSent' && news.why === 'signInEnded') held.refused(who.token);
      tell(news);
    });
    const stopsHearing = held.onChange(() => {
      if (not(isStillSignedIn(who))) letsGo();
    });
    return () => {
      stopsHearing();
      letsGo();
    };
  };

  const isChildAccount = (): Result.Async<boolean, ReadFailure | 'signedOut'> =>
    readsAsPlayer<boolean, ReadFailure>(({token, isChildAccount: known}) => maybe(known).either(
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
      : readsAsPlayer<readonly NamedLine[], ReadFailure>(({token}) =>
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
      startsComputerGame: ({color, ...terms}) => asPlayer<PlayersGame, StartFailure>(({token, name}) =>
        onlineGame.startAgainstComputer({
          ...terms, side: sideToPlay.from(color, browser.crypto), lichess, lichessRequests, token
        }).map((started): PlayersGame => ({...started, player: name}))),
      playsMove: move => asPlayer<void, GameActionFailure>(({token}) =>
        onlineGame.play({...move, lichess, lichessRequests, token})),
      resignsGame: id => asPlayer<void, GameActionFailure>(({token}) =>
        onlineGame.resign({id, lichess, lichessRequests, token})),
      agreesToDraw: id => asPlayer<void, GameActionFailure>(({token}) =>
        onlineGame.agreesToDraw({id, lichess, lichessRequests, token})),
      declinesDraw: id => asPlayer<void, GameActionFailure>(({token}) =>
        onlineGame.declinesDraw({id, lichess, lichessRequests, token})),
      saysInGame: line => asPlayer<void, GameActionFailure>(({token}) =>
        onlineGame.say({...line, lichess, lichessRequests, token})),
      followsGame: (shownGame, tell) => followsInTurn<GameNews>({
        turnOf: () => `chess-game:${shownGame.id}`,
        inTab: tab => tell({type: 'followedBy', tab}),
        listens: ({token, name}, hears) => gameStream.listen({
          ...shownGame, lichess, token, player: name, rest,
          readsChat: leaving => readsChat({id: shownGame.id, tell: hears, leaving})
        }, hears),
        isLast,
        tell
      }),
      readsWaitingChat: ({id, opponent}, tell) => unions.someCaseOf(held.now(), {
        signedIn: ({who}): () => void => {
          const leaving = new AbortController();
          readsChatOnce({id, tell, leaving: leaving.signal}, {player: who.name, opponent});
          return () => leaving.abort();
        }
      }).orElse(() => undefined),
      hearsChallenges: tell => followsInTurn<ChallengeListNews>({
        turnOf: ({name}) => `chess-challenges:${name.toLowerCase()}`,
        inTab: tab => tell({type: 'heardIn', tab}),
        listens: ({token, name}, hears) => incomingChallenges.listen({lichess, token, player: name, rest}, hears),
        isLast: ({type}) => type === 'signInEnded',
        tell
      }),
      acceptsChallenge: id => asPlayer<void, AnswerFailure>(({token}) =>
        challengeAnswers.accept({id, lichess, lichessRequests, token})),
      declinesChallenge: (id, reason) => asPlayer<void, AnswerFailure>(({token}) =>
        challengeAnswers.decline({id, reason, lichess, lichessRequests, token})),
      challengesFriend: (terms, tell) => unions.someCaseOf(held.now(), {
        signedIn: ({who}): () => void => challengesAs(who, terms, tell)
      }).either(letsGo => letsGo, () => {
        tell({type: 'notSent', why: 'signedOut'});
        return () => undefined;
      }),
      listsGames: leaving => readsAsPlayer<GameList, GameListFailure>(({token, name}) =>
        lichessGames.list({leaving, lichess, lichessRequests, token, name})),
      friendsPermission: wanted => permissionIn(held.now(), wanted),
      listsFriends: leaving => readsAsPlayer<FriendList, FriendListFailure>(({token}) =>
        lichessFriends.list({leaving, lichess, lichessRequests, token})),
      lastPlayedWith: (friend, leaving) => readsAsPlayer<Maybe<number>, ReadFailure>(({token, name}) =>
        lichessFriends.lastPlayedWith({friend, leaving, lichess, lichessRequests, token, name})),
      seesFriends: (names, leaving) => lichessFriends.see({names, leaving, lichess, lichessRequests}),
      findsPlayers: (term, leaving) => lichessPlayers.find({term, leaving, lichess, lichessRequests}),
      ratesPlayers: (names, leaving) => lichessPlayers.rate({names, leaving, lichess, lichessRequests}),
      followsPlayer: name => asPlayer<void, FollowFailure>(({token}) =>
        lichessFriends.follow({name, lichess, lichessRequests, token}))
    }
  };
};
