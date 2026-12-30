import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, Result} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {unions} from '@components/unions';
import {StorageRefusal} from '@transport';
import {Clock} from '@components/chess/clock';
import {Move} from '@components/chess';
import type {Browser} from './browser';
import {
  account, AccountFailure, SignedIn, KeptSignIn, keptSignIn, Permission, permissions, TripAnswer, roundTrip,
  DepartureFailure
} from './signIn';
import {
  challenge, ChallengeNews, challengeAnswers, DeclineReason, AnswerFailure, ChallengesNews, incomingChallenges
} from './challenges';
import {onlineGame, StartedGame, StartFailure, GameActionFailure} from './onlineGame';
import {followedChat, ChatReadFailure, gameStream, GameNews, ChatLine, gameChat, Names, NamedLine} from './followedGame';
import {
  FriendList, friendsOnLichess, FriendPresences, FriendListFailure, FollowFailure, PresenceFailure, playersOnLichess,
  RatedPlayers, SearchFailure
} from './otherPlayers';
import {GameListFailure, gamesOnLichess, GameList} from './listedGames';
import {minuteOfRest, requests} from './requestQueue';
import {oneTab} from './oneTab';
import {SeatChange, seatChange} from './seatChange';
import {ColorChoice, sideToPlay} from './sideToPlay';
import {ReadFailure} from './readFailure';

type SignedInSeat = {readonly type: 'signedIn'; readonly who: KeptSignIn; readonly isApproving: boolean};

export type Seat =
  | {readonly type: 'signedOut'}
  | {readonly type: 'signingIn'}
  | {readonly type: 'justSignedOut'}
  | SignedInSeat;

export type FriendsPermission = 'given' | 'notGiven' | 'beingGiven';

type Player = {readonly seat: Seat; readonly answered?: string; readonly refusedToken?: string};

// a tab hears no `storage` event for what it wrote itself
const lichessAnswered = 'lichess-answered';

const signedOut: Seat = {type: 'signedOut'};
const signingIn: Seat = {type: 'signingIn'};

const seated = (signedIn: Maybe<KeptSignIn>, otherwise: Seat): Seat =>
  signedIn.map((who): Seat => ({type: 'signedIn', who, isApproving: false})).orElse(otherwise);

const left = (seat: Seat): Seat => unions.someCaseOf(seat, {
  signedIn: (): Seat => ({type: 'justSignedOut'})
}).orElse(signedOut);

const approving = (seat: Seat): Seat => unions.someCaseOf(seat, {
  signedIn: (signedIn): Seat => ({...signedIn, isApproving: true})
}).orElse(signingIn);

const seatedAgain = (
  {who: before, isApproving}: SignedInSeat, signedIn: Maybe<KeptSignIn>, goneWhileApproving: Seat
): Seat => signedIn
  .map((who): Seat => ({type: 'signedIn', who, isApproving: isApproving && who.name === before.name}))
  .orElse(isApproving ? goneWhileApproving : signedOut);

const reread = (held: Seat, signedIn: Maybe<KeptSignIn>, goneWhileApproving: Seat): Seat => unions.caseOf(held, {
  signingIn: (seat): Seat => seat,
  signedIn: (seat): Seat => seatedAgain(seat, signedIn, goneWhileApproving),
  signedOut: (): Seat => seated(signedIn, signedOut),
  justSignedOut: (): Seat => seated(signedIn, signedOut)
});

const permissionIn = (seat: Seat, wanted: Permission): FriendsPermission => unions.someCaseOf(seat, {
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

type GameAddress = {readonly id: string; readonly lichess: string};

export type PlayersGame = StartedGame & {readonly player: string};

export type ShownGame = {readonly id: string; readonly shown: () => readonly ChatLine[]};

export type WaitingChat = {readonly id: string; readonly opponent: string};

type SignInLapse = 'signedOut' | 'signInEnded';

type HeardIn = {readonly type: 'heardIn'; readonly tab: 'this' | 'another'};

export type ChallengeStreamNews = ChallengesNews | HeardIn;

type Subscription<News> = {
  readonly listens: (who: KeptSignIn, hears: (news: News) => void) => () => void;
  readonly isTheLast: (news: News) => boolean;
  readonly tell: (news: News) => void;
  readonly stopping: AbortSignal;
  readonly noMoreComes: () => void;
};

type ChatFollower = Pick<Subscription<GameNews>, 'tell'> & {readonly game: GameAddress; readonly leaving: AbortSignal};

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

type ReturnedPlayer = {
  readonly from?: string;
  readonly signedIn: Result.Async<SignedIn, TripFailure>;
};

export type PlayerSignIn = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly onSignInEnded: (heard: () => void) => () => void;
  readonly now: () => Seat;
  readonly leaves: (
    trip: Lichess & {readonly from: string; readonly keep: boolean}
  ) => Result.Async<string, DepartureFailure>;
  readonly comesBack: (search: string, lichess: Lichess) => Maybe<ReturnedPlayer>;
  readonly startsComputerGame: (
    terms: ComputerGameTerms & {readonly lichess: string}
  ) => Result.Async<PlayersGame, StartFailure>;
  readonly playsMove: (move: PlayersMove & {readonly lichess: string}) => Result.Async<void, GameActionFailure>;
  readonly resignsGame: (address: GameAddress) => Result.Async<void, GameActionFailure>;
  readonly agreesToADraw: (address: GameAddress) => Result.Async<void, GameActionFailure>;
  readonly declinesADraw: (address: GameAddress) => Result.Async<void, GameActionFailure>;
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
  readonly acceptsChallenge: (address: GameAddress) => Result.Async<void, AnswerFailure>;
  readonly declinesChallenge: (
    address: GameAddress & {readonly reason?: DeclineReason}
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

export const playerSignIn = (browser: Browser, hearsOfStorage: (tell: () => void) => () => void): PlayerSignIn => {
  const read = (): Maybe<KeptSignIn> => keptSignIn.readFrom(browser, Date.now());
  const player = store<Player, SeatChange>({slice: {
    initial: {seat: seated(read(), signedOut)},
    reduce: reducers.from<Player, SeatChange>({
      answered: (held, {search}): Player => ({...held, answered: search}),
      signInStarted: (held): Player => ({...held, seat: signingIn}),
      approvalStarted: (held): Player => ({...held, seat: approving(held.seat)}),
      settled: (held, {signedIn}): Player => ({...held, seat: seated(signedIn, signedOut)}),
      signedOut: (held): Player => ({...held, seat: left(held.seat)}),
      reread: (held, {signedIn}): Player => ({...held, seat: reread(held.seat, signedIn, signedOut)}),
      signInEnded: (held, {signedIn, refusedToken}): Player =>
        ({...held, seat: reread(held.seat, signedIn, signingIn), refusedToken})
    })
  }});
  const rest = minuteOfRest();
  const lichessRequests = requests(rest);
  const readAgain = (): void => player.dispatch(seatChange.reread({signedIn: read()}));

  const tokenRefused = (token: string): void => {
    keptSignIn.forgetTokenIn(browser, token);
    player.dispatch(seatChange.signInEnded({signedIn: read(), refusedToken: token}));
  };

  const signedInAgain = ({name, token}: KeptSignIn): Maybe<KeptSignIn> =>
    unions.someCaseOf(player.state.seat, {signedIn: ({who}): KeptSignIn => who})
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
  ): () => void => unions.someCaseOf(player.state.seat, {
    signedIn: ({who}): () => void => oneTab.follows({locks: browser.navigator.locks, name: turnOf(who)}, {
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
  ): Result.Async<T, Why | SignInLapse> => unions.someCaseOf(player.state.seat, {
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

  const isStillSeated = ({name}: KeptSignIn): boolean => unions.someCaseOf(player.state.seat, {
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
      if (not(isStillSeated(who))) letsGo();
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

  const keeps = (lichess: string, signedIn: SignedIn, keep: boolean): Result.Async<SignedIn, SignInFailure> => {
    const replaced = keptSignIn.tokensIn(browser);
    return keptSignIn.writeTo(browser, signedIn, keep).either(
      () => {
        account.signOut(lichess, replaced);
        return asyncSuccess<SignedIn, SignInFailure>(signedIn);
      },
      why => {
        account.signOut(lichess, [signedIn.token]);
        return asyncFailure<SignInFailure, SignedIn>(why);
      }
    );
  };

  const unlessSignedOut = (why: AccountFailure): SignInFailure => {
    readAgain();
    if (has(keptSignIn.tokensIn(browser))) return why;
    return unions.someCaseOf(player.state.seat, {
      signedOut: (): SignInFailure => 'signedOutMeanwhile', justSignedOut: (): SignInFailure => 'signedOutMeanwhile'
    }).orElse(why);
  };

  const forTheSignIn = (lichess: string, signedIn: SignedIn): Result.Async<SignedIn, SignInFailure> => {
    readAgain();
    const signedOutMeanwhile = (): Result.Async<SignedIn, SignInFailure> => {
      account.signOut(lichess, [signedIn.token]);
      return asyncFailure('signedOutMeanwhile');
    };
    return unions.caseOf(player.state.seat, {
      signingIn: (): Result.Async<SignedIn, SignInFailure> => asyncSuccess(signedIn),
      signedIn: (): Result.Async<SignedIn, SignInFailure> => asyncSuccess(signedIn),
      signedOut: signedOutMeanwhile,
      justSignedOut: signedOutMeanwhile
    });
  };

  const forTheSeat = (lichess: string, signedIn: SignedIn): Result.Async<SignedIn, ApprovalFailure> => {
    readAgain();
    const refused = (why: ApprovalFailure): Result.Async<SignedIn, ApprovalFailure> => {
      account.signOut(lichess, [signedIn.token]);
      return asyncFailure(why);
    };
    return unions.caseOf(player.state.seat, {
      signingIn: (): Result.Async<SignedIn, ApprovalFailure> => asyncSuccess(signedIn),
      signedIn: ({who}): Result.Async<SignedIn, ApprovalFailure> =>
        who.name === signedIn.name ? asyncSuccess(signedIn) : refused('anotherPlayer'),
      signedOut: (): Result.Async<SignedIn, ApprovalFailure> => refused('signedOutMeanwhile'),
      justSignedOut: (): Result.Async<SignedIn, ApprovalFailure> => refused('signedOutMeanwhile')
    });
  };

  const answered = <Why extends ApprovalFailure>(
    answer: TripAnswer, {lichess, returnTo}: Lichess,
    seated: (lichess: string, signedIn: SignedIn) => Result.Async<SignedIn, Why>
  ): Result.Async<SignedIn, Why | SignInFailure> =>
    unions.caseOf(answer, {
      approved: ({code, secret, keep, permissions: given}): Result.Async<SignedIn, Why | SignInFailure> => {
        player.dispatch(answer.wasSignedIn ? seatChange.approvalStarted() : seatChange.signInStarted());
        return account.signIn({lichess, code, secret, returnTo, permissions: given, now: Date.now()})
          .or(why => asyncFailure<Why | SignInFailure, SignedIn>(unlessSignedOut(why)))
          .mBind((signedIn): Result.Async<SignedIn, Why | SignInFailure> => seated(lichess, signedIn))
          .mBind((signedIn): Result.Async<SignedIn, Why | SignInFailure> => keeps(lichess, signedIn, keep))
          .onComplete(() => {
            player.dispatch(seatChange.settled({signedIn: read()}));
            browser.dispatchEvent(new Event(lichessAnswered));
          });
      },
      declined: ({type}): Result.Async<SignedIn, Why | SignInFailure> => asyncFailure(type),
      refused: ({type}): Result.Async<SignedIn, Why | SignInFailure> => asyncFailure(type)
    });

  const tokensForgotten = (): readonly string[] => {
    const tokens = keptSignIn.tokensIn(browser);
    keptSignIn.forgetIn(browser);
    player.dispatch(seatChange.signedOut());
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
      const {seat} = current();
      if (seat !== previous.seat) unions.someCaseOf(seat, {justSignedOut: (): void => heard()});
    }),
    onSignInEnded: heard => player.subscribe((previous, current) => {
      const {seat, refusedToken} = current();
      if (refusedToken !== previous.refusedToken) unions.someCaseOf(seat, {
        signedOut: (): void => heard(), justSignedOut: (): void => heard()
      });
    }),
    now: () => player.state.seat,
    leaves: trip => keptSignIn.hasRoomIn(browser, trip.keep).either(
      () => roundTrip.leavingFrom(browser, {
        ...trip, player: unions.someCaseOf(player.state.seat, {signedIn: ({who}): string => who.name})
      }),
      why => asyncFailure<DepartureFailure, string>(why)
    ),
    comesBack: (search, lichess) => maybe(search === player.state.answered ? undefined : search)
      .mBind(newSearch => roundTrip.answerIn(browser, newSearch))
      .map(answer => {
        player.dispatch(seatChange.answered({search}));
        const fromThisTab = maybe(answer.from).map((): boolean => true).orElse(false);
        const signedIn = answer.wasSignedIn
          ? answered(answer, lichess, forTheSeat).or(why => asyncFailure<TripFailure, SignedIn>(
            fromThisTab ? {type: 'approval', why} : {type: 'notFromThisTab', why}))
          : answered(answer, lichess, forTheSignIn).or(why => asyncFailure<TripFailure, SignedIn>(
            fromThisTab ? {type: 'signIn', why} : {type: 'notFromThisTab', why}));
        return {from: answer.from, signedIn};
      }),
    startsComputerGame: ({color, ...terms}) => asThePlayer<PlayersGame, StartFailure>(({token, name}) =>
      onlineGame.startAgainstTheComputer({
        ...terms, side: sideToPlay.from(color, browser.crypto), lichessRequests, token
      }).map((started): PlayersGame => ({...started, player: name}))),
    playsMove: move => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.play({...move, lichessRequests, token})),
    resignsGame: address => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.resign({...address, lichessRequests, token})),
    agreesToADraw: address => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.agreesToADraw({...address, lichessRequests, token})),
    declinesADraw: address => asThePlayer<void, GameActionFailure>(({token}) =>
      onlineGame.declinesADraw({...address, lichessRequests, token})),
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
    readsChatWhileWaiting: ({opponent, ...game}, tell) => unions.someCaseOf(player.state.seat, {
      signedIn: ({who}): () => void => {
        const leaving = new AbortController();
        readsTheChatOnce({game, tell, leaving: leaving.signal}, {player: who.name, opponent});
        return () => leaving.abort();
      }
    }).orElse(() => undefined),
    hearsChallenges: (asked, tell) => followsInTurn<ChallengesNews>({
      turnOf: ({name}) => `chess-challenges:${name.toLowerCase()}`,
      inTab: tab => tell({type: 'heardIn', tab}),
      listens: ({token, name}, hears) => incomingChallenges.listen({...asked, token, player: name, rest}, hears),
      isTheLast: ({type}) => type === 'signInEnded',
      tell
    }),
    acceptsChallenge: address => asThePlayer<void, AnswerFailure>(({token}) =>
      challengeAnswers.accept({...address, lichessRequests, token})),
    declinesChallenge: address => asThePlayer<void, AnswerFailure>(({token}) =>
      challengeAnswers.decline({...address, lichessRequests, token})),
    challengesAFriend: (terms, tell) => unions.someCaseOf(player.state.seat, {
      signedIn: ({who}): () => void => challengesAs(who, terms, tell)
    }).either(letsGo => letsGo, () => {
      tell({type: 'notSent', why: 'signedOut'});
      return () => undefined;
    }),
    listsGames: asked => readsAsThePlayer<GameList, GameListFailure>(({token, name}) =>
      gamesOnLichess.list({...asked, lichessRequests, token, name})),
    friendsPermission: wanted => permissionIn(player.state.seat, wanted),
    listsFriends: asked => readsAsThePlayer<FriendList, FriendListFailure>(({token}) =>
      friendsOnLichess.list({...asked, lichessRequests, token})),
    lastPlayedWith: asked => readsAsThePlayer<Maybe<number>, ReadFailure>(({token, name}) =>
      friendsOnLichess.lastPlayedWith({...asked, lichessRequests, token, name})),
    seesFriends: asked => friendsOnLichess.see({...asked, lichessRequests}),
    findsPlayers: asked => playersOnLichess.find({...asked, lichessRequests}),
    ratesPlayers: asked => playersOnLichess.rate({...asked, lichessRequests}),
    followsPlayer: asked => asThePlayer<void, FollowFailure>(({token}) =>
      friendsOnLichess.follow({...asked, lichessRequests, token})),
    signsOut: lichess => {
      account.signOut(lichess, tokensForgotten());
    },
    signsOutToLeave: lichess => account.signOutToLeave(lichess, tokensForgotten())
  };
};
