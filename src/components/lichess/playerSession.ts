import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, Result} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {unions} from '@components/unions';
import {StorageRefusal} from '@transport';
import {Clock} from '@components/chess/clock';
import {Move} from '@components/chess';
import type {LichessBrowser} from './lichessBrowser';
import {
  account, AccountFailure, SignIn, KeptSignIn, keptSignIn, Permission, permissions, TripAnswer, roundTrip,
  DepartureFailure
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
import {SignInChange, signInChange} from './signInChange';
import {ColorChoice, sideToPlay} from './sideToPlay';
import {ReadFailure} from './readFailure';

type SignedIn = {readonly type: 'signedIn'; readonly who: KeptSignIn; readonly isApproving: boolean};

export type SignInState =
  | {readonly type: 'signedOut'}
  | {readonly type: 'signingIn'}
  | {readonly type: 'justSignedOut'}
  | SignedIn;

export type FriendsPermission = 'given' | 'notGiven' | 'beingGiven';

type Player = {readonly signInState: SignInState; readonly answered?: string; readonly refusedToken?: string};

// a tab hears no `storage` event for what it wrote itself
const lichessAnswered = 'lichess-answered';

const signedOut: SignInState = {type: 'signedOut'};
const signingIn: SignInState = {type: 'signingIn'};

const signInStateFrom = (signIn: Maybe<KeptSignIn>, otherwise: SignInState): SignInState =>
  signIn.map((who): SignInState => ({type: 'signedIn', who, isApproving: false})).orElse(otherwise);

const left = (signInState: SignInState): SignInState => unions.someCaseOf(signInState, {
  signedIn: (): SignInState => ({type: 'justSignedOut'})
}).orElse(signedOut);

const approving = (signInState: SignInState): SignInState => unions.someCaseOf(signInState, {
  signedIn: (signedIn): SignInState => ({...signedIn, isApproving: true})
}).orElse(signingIn);

const rereadSignedIn = (
  {who: before, isApproving}: SignedIn, signIn: Maybe<KeptSignIn>, goneWhileApproving: SignInState
): SignInState => signIn
  .map((who): SignInState => ({type: 'signedIn', who, isApproving: isApproving && who.name === before.name}))
  .orElse(isApproving ? goneWhileApproving : signedOut);

const reread = (
  held: SignInState, signIn: Maybe<KeptSignIn>, goneWhileApproving: SignInState
): SignInState => unions.caseOf(held, {
  signingIn: (signInState): SignInState => signInState,
  signedIn: (signInState): SignInState => rereadSignedIn(signInState, signIn, goneWhileApproving),
  signedOut: (): SignInState => signInStateFrom(signIn, signedOut),
  justSignedOut: (): SignInState => signInStateFrom(signIn, signedOut)
});

const permissionIn = (
  signInState: SignInState, wanted: Permission
): FriendsPermission => unions.someCaseOf(signInState, {
  signedIn: ({who, isApproving}): FriendsPermission => {
    if (isApproving) return 'beingGiven';
    return permissions.include(who.permissions, wanted) ? 'given' : 'notGiven';
  }
}).orElse('notGiven');

export type ApprovalFailure = AccountFailure | 'declined' | 'anotherPlayer' | 'signedOutMeanwhile' | StorageRefusal;

export type SignInFailure = Exclude<ApprovalFailure, 'anotherPlayer'>;

type Lichess = {readonly lichess: string; readonly returnTo: string};

export type ComputerGameTerms = {readonly level: number; readonly color: ColorChoice; readonly clock?: Clock};

export type ChallengeTerms = {
  readonly friend: string;
  readonly isListed: boolean;
  readonly color: ColorChoice;
  readonly clock?: Clock;
};

export type PlayersMove = {readonly id: string; readonly move: Move};

export type PlayersLine = {readonly id: string; readonly words: string};

type GameReference = {readonly id: string; readonly lichess: string};

type ChallengeReference = {readonly id: string; readonly lichess: string};

export type PlayersGame = StartedGame & {readonly player: string};

export type ShownGame = {readonly id: string; readonly shown: () => readonly ChatLine[]};

export type WaitingChat = {readonly id: string; readonly opponent: string};

type SignInLapse = 'signedOut' | 'signInEnded';

type HeardIn = {readonly type: 'heardIn'; readonly tab: 'this' | 'another'};

export type ChallengeStreamNews = ChallengeListNews | HeardIn;

type Subscription<News> = {
  readonly listens: (who: KeptSignIn, hears: (news: News) => void) => () => void;
  readonly isTheLast: (news: News) => boolean;
  readonly tell: (news: News) => void;
  readonly stopping: AbortSignal;
  readonly noMoreComes: () => void;
};

type ChatFollower = Pick<Subscription<GameNews>, 'tell'> & {
  readonly game: GameReference;
  readonly leaving: AbortSignal;
};

type QueuedSubscription<News> = Pick<Subscription<News>, 'listens' | 'isTheLast' | 'tell'> & {
  readonly turnOf: (who: KeptSignIn) => string;
  readonly inTab: (tab: 'this' | 'another') => void;
};

const isTheLast = (news: GameNews): boolean => unions.caseOf(news, {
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

export type TripFailure =
  | {readonly type: 'signIn'; readonly why: SignInFailure}
  | {readonly type: 'approval'; readonly why: ApprovalFailure}
  | {readonly type: 'notFromThisTab'; readonly why: ApprovalFailure};

type TripOutcome = {
  readonly from?: string;
  readonly signIn: Result.Async<SignIn, TripFailure>;
};

export type PlayerSession = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly onSignInEnded: (heard: () => void) => () => void;
  readonly now: () => SignInState;
  readonly leaves: (
    trip: Lichess & {readonly from: string; readonly keep: boolean}
  ) => Result.Async<string, DepartureFailure>;
  readonly comesBack: (search: string, lichess: Lichess) => Maybe<TripOutcome>;
  readonly startsComputerGame: (
    terms: ComputerGameTerms & {readonly lichess: string}
  ) => Result.Async<PlayersGame, StartFailure>;
  readonly playsMove: (move: PlayersMove & {readonly lichess: string}) => Result.Async<void, GameActionFailure>;
  readonly resignsGame: (reference: GameReference) => Result.Async<void, GameActionFailure>;
  readonly agreesToADraw: (reference: GameReference) => Result.Async<void, GameActionFailure>;
  readonly declinesADraw: (reference: GameReference) => Result.Async<void, GameActionFailure>;
  readonly saysInTheGame: (line: PlayersLine & {readonly lichess: string}) => Result.Async<void, GameActionFailure>;
  readonly followsGame: (
    game: ShownGame & {readonly lichess: string}, tell: (news: GameNews) => void
  ) => () => void;
  readonly readsChatWhileWaiting: (
    chat: WaitingChat & {readonly lichess: string}, tell: (news: GameNews) => void
  ) => () => void;
  readonly hearsChallenges: (
    asked: {readonly lichess: string}, tell: (news: ChallengeStreamNews) => void
  ) => () => void;
  readonly acceptsChallenge: (reference: ChallengeReference) => Result.Async<void, AnswerFailure>;
  readonly declinesChallenge: (
    reference: ChallengeReference & {readonly reason?: DeclineReason}
  ) => Result.Async<void, AnswerFailure>;
  readonly challengesAFriend: (
    terms: ChallengeTerms & {readonly lichess: string}, tell: (news: ChallengeNews) => void
  ) => () => void;
  readonly listsGames: (
    asked: {readonly lichess: string; readonly leaving: AbortSignal}
  ) => Result.Async<GameList, GameListFailure>;
  readonly friendsPermission: (wanted: Permission) => FriendsPermission;
  readonly listsFriends: (
    asked: {readonly lichess: string; readonly leaving: AbortSignal}
  ) => Result.Async<FriendList, FriendListFailure | 'signedOut'>;
  readonly lastPlayedWith: (
    asked: {readonly lichess: string; readonly friend: string; readonly leaving: AbortSignal}
  ) => Result.Async<Maybe<number>, ReadFailure | 'signedOut'>;
  readonly seesFriends: (
    asked: {readonly lichess: string; readonly names: readonly string[]; readonly leaving: AbortSignal}
  ) => Result.Async<FriendPresences, PresenceFailure>;
  readonly findsPlayers: (
    asked: {readonly lichess: string; readonly term: string; readonly leaving: AbortSignal}
  ) => Result.Async<readonly string[], SearchFailure>;
  readonly ratesPlayers: (
    asked: {readonly lichess: string; readonly names: readonly string[]; readonly leaving: AbortSignal}
  ) => Result.Async<RatedPlayers, SearchFailure>;
  readonly followsPlayer: (
    asked: {readonly lichess: string; readonly name: string}
  ) => Result.Async<void, FollowFailure | 'signedOut'>;
  readonly signsOut: (lichess: string) => void;
  readonly signsOutToLeave: (lichess: string) => Result.Async<void, never>;
};

export const playerSession = (
  browser: LichessBrowser, hearsOfStorage: (tell: () => void) => () => void
): PlayerSession => {
  const read = (): Maybe<KeptSignIn> => keptSignIn.readFrom(browser, Date.now());
  const player = store<Player, SignInChange>({slice: {
    initial: {signInState: signInStateFrom(read(), signedOut)},
    reduce: reducers.from<Player, SignInChange>({
      answered: (held, {search}): Player => ({...held, answered: search}),
      started: (held): Player => ({...held, signInState: signingIn}),
      approvalStarted: (held): Player => ({...held, signInState: approving(held.signInState)}),
      settled: (held, {signIn}): Player => ({...held, signInState: signInStateFrom(signIn, signedOut)}),
      signedOut: (held): Player => ({...held, signInState: left(held.signInState)}),
      reread: (held, {signIn}): Player => ({...held, signInState: reread(held.signInState, signIn, signedOut)}),
      ended: (held, {signIn, refusedToken}): Player =>
        ({...held, signInState: reread(held.signInState, signIn, signingIn), refusedToken})
    })
  }});
  const rest = minuteOfRest();
  const lichessRequests = requests(rest);
  const readAgain = (): void => player.dispatch(signInChange.reread({signIn: read()}));

  const tokenRefused = (token: string): void => {
    keptSignIn.forgetTokenIn(browser, token);
    player.dispatch(signInChange.ended({signIn: read(), refusedToken: token}));
  };

  const signedInAgain = ({name, token}: KeptSignIn): Maybe<KeptSignIn> =>
    unions.someCaseOf(player.state.signInState, {signedIn: ({who}): KeptSignIn => who})
      .mBind(who => maybe(who.name === name && who.token !== token ? who : undefined));

  const followsAs = <News extends {readonly type: string}>(who: KeptSignIn, subscription: Subscription<News>): void => {
    const {listens, isTheLast, tell, stopping, noMoreComes} = subscription;
    const hears = (news: News): void => {
      tell(news);
      if (isTheLast(news)) noMoreComes();
    };
    const stops = listens(who, news => {
      if (news.type !== 'signInEnded') return hears(news);
      tokenRefused(who.token);
      signedInAgain(who).either(again => followsAs(again, subscription), () => hears(news));
    });
    stopping.addEventListener('abort', stops);
  };

  const followsInTurn = <News extends {readonly type: string}>(
    {turnOf, inTab, ...subscription}: QueuedSubscription<News>
  ): () => void => unions.someCaseOf(player.state.signInState, {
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

  const asThePlayer = <T, Why>(
    asks: (who: KeptSignIn) => Result.Async<T, Why | SignInLapse>
  ): Result.Async<T, Why | SignInLapse> => unions.someCaseOf(player.state.signInState, {
    signedIn: ({who}): Result.Async<T, Why | SignInLapse> => asks(who).onFailure(why => {
      if (why === 'signInEnded') tokenRefused(who.token);
    })
  }).orElse(asyncFailure<Why | SignInLapse, T>('signedOut'));

  const readsAsThePlayer = <T, Why>(
    asks: (who: KeptSignIn) => Result.Async<T, Why | SignInLapse>
  ): Result.Async<T, Why | SignInLapse> => {
    const readsAs = (who: KeptSignIn): Result.Async<T, Why | SignInLapse> => asks(who).or(why => {
      if (why !== 'signInEnded') return asyncFailure<Why | SignInLapse, T>(why);
      tokenRefused(who.token);
      return signedInAgain(who).map(readsAs).orElse(asyncFailure<Why | SignInLapse, T>(why));
    });
    return asThePlayer<T, Why>(readsAs);
  };

  const isStillSignedIn = ({name}: KeptSignIn): boolean => unions.someCaseOf(player.state.signInState, {
    signedIn: ({who}): boolean => who.name === name
  }).orElse(false);

  const challengesAs = (
    who: KeptSignIn,
    {color, ...terms}: ChallengeTerms & {readonly lichess: string},
    tell: (news: ChallengeNews) => void
  ): () => void => {
    const side = sideToPlay.from(color, browser.crypto);
    const letsGo = challenge.send({...terms, side, lichessRequests, token: who.token}, news => {
      if (news.type === 'notSent' && news.why === 'signInEnded') tokenRefused(who.token);
      tell(news);
    });
    const stopsHearing = player.subscribe(() => {
      if (not(isStillSignedIn(who))) letsGo();
    });
    return () => {
      stopsHearing();
      letsGo();
    };
  };

  const isAChilds = (lichess: string): Result.Async<boolean, ReadFailure | 'signedOut'> =>
    readsAsThePlayer<boolean, ReadFailure>(({token, isAChilds: known}) => maybe(known).either(
      answer => asyncSuccess<boolean, ReadFailure>(answer),
      () => account.isAChilds({lichessRequests, lichess, token}).onSuccess(answer => {
        keptSignIn.learnIn(browser, {token, isAChilds: answer});
        readAgain();
      })
    ));

  // Lichess leaves chat out of a child's game stream; its /chat answer does not check
  const readsChat = (
    {game: {id, lichess}, tell, leaving}: ChatFollower
  ): Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'> => isAChilds(lichess)
    .onSuccess(isTheChilds => {
      if (not(isTheChilds || leaving.aborted)) tell({type: 'chatAskedFor'});
    })
    .mBind(isTheChilds => isTheChilds
      ? asyncFailure<ChatReadFailure | 'withheld', readonly NamedLine[]>('withheld')
      : readsAsThePlayer<readonly NamedLine[], ReadFailure>(({token}) =>
        gameChat.read({lichessRequests, lichess, token, id, leaving})));

  const readsTheChatOnce = ({game, tell, leaving}: ChatFollower, names: Names): void => followedChat({
    reads: () => readsChat({game, tell, leaving}),
    tell: ({lines, ...news}) => tell({type: 'chat', lines: gameChat.between(names, lines), ...news}),
    withheld: () => tell({type: 'chatWithheld'}),
    leaving
  }).opened([]);

  const keeps = (lichess: string, signIn: SignIn, keep: boolean): Result.Async<SignIn, SignInFailure> => {
    const replaced = keptSignIn.tokensIn(browser);
    return keptSignIn.writeTo(browser, signIn, keep).either(
      () => {
        account.signOut(lichess, replaced);
        return asyncSuccess<SignIn, SignInFailure>(signIn);
      },
      why => {
        account.signOut(lichess, [signIn.token]);
        return asyncFailure<SignInFailure, SignIn>(why);
      }
    );
  };

  const unlessSignedOut = (why: AccountFailure): SignInFailure => {
    readAgain();
    if (has(keptSignIn.tokensIn(browser))) return why;
    return unions.someCaseOf(player.state.signInState, {
      signedOut: (): SignInFailure => 'signedOutMeanwhile', justSignedOut: (): SignInFailure => 'signedOutMeanwhile'
    }).orElse(why);
  };

  const checksSignIn = (lichess: string, signIn: SignIn): Result.Async<SignIn, SignInFailure> => {
    readAgain();
    const signedOutMeanwhile = (): Result.Async<SignIn, SignInFailure> => {
      account.signOut(lichess, [signIn.token]);
      return asyncFailure('signedOutMeanwhile');
    };
    return unions.caseOf(player.state.signInState, {
      signingIn: (): Result.Async<SignIn, SignInFailure> => asyncSuccess(signIn),
      signedIn: (): Result.Async<SignIn, SignInFailure> => asyncSuccess(signIn),
      signedOut: signedOutMeanwhile,
      justSignedOut: signedOutMeanwhile
    });
  };

  const checksApproval = (lichess: string, signIn: SignIn): Result.Async<SignIn, ApprovalFailure> => {
    readAgain();
    const refused = (why: ApprovalFailure): Result.Async<SignIn, ApprovalFailure> => {
      account.signOut(lichess, [signIn.token]);
      return asyncFailure(why);
    };
    return unions.caseOf(player.state.signInState, {
      signingIn: (): Result.Async<SignIn, ApprovalFailure> => asyncSuccess(signIn),
      signedIn: ({who}): Result.Async<SignIn, ApprovalFailure> =>
        who.name === signIn.name ? asyncSuccess(signIn) : refused('anotherPlayer'),
      signedOut: (): Result.Async<SignIn, ApprovalFailure> => refused('signedOutMeanwhile'),
      justSignedOut: (): Result.Async<SignIn, ApprovalFailure> => refused('signedOutMeanwhile')
    });
  };

  const answered = <Why extends ApprovalFailure>(
    answer: TripAnswer, {lichess, returnTo}: Lichess,
    checks: (lichess: string, signIn: SignIn) => Result.Async<SignIn, Why>
  ): Result.Async<SignIn, Why | SignInFailure> =>
    unions.caseOf(answer, {
      approved: ({code, secret, keep, permissions: given}): Result.Async<SignIn, Why | SignInFailure> => {
        player.dispatch(answer.wasSignedIn ? signInChange.approvalStarted() : signInChange.started());
        return account.signIn({lichess, code, secret, returnTo, permissions: given, now: Date.now()})
          .or(why => asyncFailure<Why | SignInFailure, SignIn>(unlessSignedOut(why)))
          .mBind((signIn): Result.Async<SignIn, Why | SignInFailure> => checks(lichess, signIn))
          .mBind((signIn): Result.Async<SignIn, Why | SignInFailure> => keeps(lichess, signIn, keep))
          .onComplete(() => {
            player.dispatch(signInChange.settled({signIn: read()}));
            browser.dispatchEvent(new Event(lichessAnswered));
          });
      },
      declined: ({type}): Result.Async<SignIn, Why | SignInFailure> => asyncFailure(type),
      refused: ({type}): Result.Async<SignIn, Why | SignInFailure> => asyncFailure(type)
    });

  const tokensForgotten = (): readonly string[] => {
    const tokens = keptSignIn.tokensIn(browser);
    keptSignIn.forgetIn(browser);
    player.dispatch(signInChange.signedOut());
    return tokens;
  };

  return {
    subscribe: changed => {
      const stopHearing = player.subscribe(() => changed());
      const stopHearingOfStorage = hearsOfStorage(readAgain);
      browser.addEventListener(lichessAnswered, readAgain);
      return () => {
        stopHearingOfStorage();
        browser.removeEventListener(lichessAnswered, readAgain);
        stopHearing();
      };
    },
    onSignedOut: heard => player.subscribe((previous, current) => {
      const {signInState} = current();
      if (signInState !== previous.signInState) unions.someCaseOf(signInState, {justSignedOut: (): void => heard()});
    }),
    onSignInEnded: heard => player.subscribe((previous, current) => {
      const {signInState, refusedToken} = current();
      if (refusedToken !== previous.refusedToken) unions.someCaseOf(signInState, {
        signedOut: (): void => heard(), justSignedOut: (): void => heard()
      });
    }),
    now: () => player.state.signInState,
    leaves: trip => keptSignIn.hasRoomIn(browser, trip.keep).either(
      () => roundTrip.leavingFrom(browser, {
        ...trip, player: unions.someCaseOf(player.state.signInState, {signedIn: ({who}): string => who.name})
      }),
      why => asyncFailure<DepartureFailure, string>(why)
    ),
    comesBack: (search, lichess) => maybe(search === player.state.answered ? undefined : search)
      .mBind(newSearch => roundTrip.answerIn(browser, newSearch))
      .map(answer => {
        player.dispatch(signInChange.answered({search}));
        const fromThisTab = maybe(answer.from).map((): boolean => true).orElse(false);
        const signIn = answer.wasSignedIn
          ? answered(answer, lichess, checksApproval).or(why => asyncFailure<TripFailure, SignIn>(
            fromThisTab ? {type: 'approval', why} : {type: 'notFromThisTab', why}))
          : answered(answer, lichess, checksSignIn).or(why => asyncFailure<TripFailure, SignIn>(
            fromThisTab ? {type: 'signIn', why} : {type: 'notFromThisTab', why}));
        return {from: answer.from, signIn};
      }),
    startsComputerGame: ({color, ...terms}) => asThePlayer<PlayersGame, StartFailure>(({token, name}) =>
      onlineGame.startAgainstTheComputer({
        ...terms, side: sideToPlay.from(color, browser.crypto), lichessRequests, token
      }).map((started): PlayersGame => ({...started, player: name}))),
    playsMove: move => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.play({...move, lichessRequests, token})),
    resignsGame: reference => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.resign({...reference, lichessRequests, token})),
    agreesToADraw: reference => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.agreesToADraw({...reference, lichessRequests, token})),
    declinesADraw: reference => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.declinesADraw({...reference, lichessRequests, token})),
    saysInTheGame: line => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.say({...line, lichessRequests, token})),
    followsGame: (game, tell) => followsInTurn<GameNews>({
      turnOf: () => `chess-game:${game.id}`,
      inTab: tab => tell({type: 'followedBy', tab}),
      listens: ({token, name}, hears) => gameStream.listen({
        ...game, token, player: name, rest,
        readsChat: leaving => readsChat({game, tell: hears, leaving})
      }, hears),
      isTheLast,
      tell
    }),
    readsChatWhileWaiting: ({opponent, ...game}, tell) => unions.someCaseOf(player.state.signInState, {
      signedIn: ({who}): () => void => {
        const leaving = new AbortController();
        readsTheChatOnce({game, tell, leaving: leaving.signal}, {player: who.name, opponent});
        return () => leaving.abort();
      }
    }).orElse(() => undefined),
    hearsChallenges: (asked, tell) => followsInTurn<ChallengeListNews>({
      turnOf: ({name}) => `chess-challenges:${name.toLowerCase()}`,
      inTab: tab => tell({type: 'heardIn', tab}),
      listens: ({token, name}, hears) => incomingChallenges.listen({...asked, token, player: name, rest}, hears),
      isTheLast: ({type}) => type === 'signInEnded',
      tell
    }),
    acceptsChallenge: reference => asThePlayer<void, AnswerFailure>(({token}) =>
      challengeAnswers.accept({...reference, lichessRequests, token})),
    declinesChallenge: reference => asThePlayer<void, AnswerFailure>(({token}) =>
      challengeAnswers.decline({...reference, lichessRequests, token})),
    challengesAFriend: (terms, tell) => unions.someCaseOf(player.state.signInState, {
      signedIn: ({who}): () => void => challengesAs(who, terms, tell)
    }).either(letsGo => letsGo, () => {
      tell({type: 'notSent', why: 'signedOut'});
      return () => undefined;
    }),
    listsGames: asked => readsAsThePlayer<GameList, GameListFailure>(({token, name}) =>
      lichessGames.list({...asked, lichessRequests, token, name})),
    friendsPermission: wanted => permissionIn(player.state.signInState, wanted),
    listsFriends: asked => readsAsThePlayer<FriendList, FriendListFailure>(({token}) =>
      lichessFriends.list({...asked, lichessRequests, token})),
    lastPlayedWith: asked => readsAsThePlayer<Maybe<number>, ReadFailure>(({token, name}) =>
      lichessFriends.lastPlayedWith({...asked, lichessRequests, token, name})),
    seesFriends: asked => lichessFriends.see({...asked, lichessRequests}),
    findsPlayers: asked => lichessPlayers.find({...asked, lichessRequests}),
    ratesPlayers: asked => lichessPlayers.rate({...asked, lichessRequests}),
    followsPlayer: asked => asThePlayer<void, FollowFailure>(({token}) =>
      lichessFriends.follow({...asked, lichessRequests, token})),
    signsOut: lichess => {
      account.signOut(lichess, tokensForgotten());
    },
    signsOutToLeave: lichess => account.signOutToLeave(lichess, tokensForgotten())
  };
};
