import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import type {Page} from '@page';
import {Clock} from '../clock';
import {Move} from '../model';
import {StorageRefusal} from '../storageRefusal';
import {account, NotSignedIn, SignedIn} from './account';
import {challenge, ChallengeNews} from './challenge';
import {challengeAnswers, DeclineReason, WhyNotAnswered} from './challengeAnswers';
import {onlineGame, StartedGame, WhyNotStarted, WhyNotTaken} from './onlineGame';
import {followedChat, WhyNotWhole} from './followedChat';
import {followedGame, GameNews} from './followedGame';
import {
  FriendsListed, friendsOnLichess, NowByName, WhyNoFriends, WhyNotFollowed, WhyNotSeen
} from './friendsOnLichess';
import {ChatLine, gameChat, Names, Said} from './gameChat';
import {WhyNotListed} from './gamesMissingFor';
import {gamesOnLichess, GamesListed} from './gamesOnLichess';
import {ChallengesNews, incomingChallenges} from './incomingChallenges';
import {KeptSignIn, keptSignIn} from './keptSignIn';
import {minuteOfRest} from './minuteOfRest';
import {oneTab} from './oneTab';
import {Permission, permissions} from './permissions';
import {playersOnLichess, RatedByName, WhyNotFound} from './playersOnLichess';
import {requests} from './requests';
import {Back, roundTrip, WhyNotLeft} from './roundTrip';
import {SeatChange, seatChange} from './seatChange';
import {ColorAsked, sideToPlay} from './sideToPlay';
import {WhyNotKnown} from './whyNotKnown';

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

const left = (seat: Seat): Seat => unions.someCaseOf(seat, 'type', {
  signedIn: (): Seat => ({type: 'justSignedOut'})
}).orElse(signedOut);

const approving = (seat: Seat): Seat => unions.someCaseOf(seat, 'type', {
  signedIn: (signedIn): Seat => ({...signedIn, isApproving: true})
}).orElse(signingIn);

const seatedAgain = (
  {who: before, isApproving}: SignedInSeat, signedIn: Maybe<KeptSignIn>, goneWhileApproving: Seat
): Seat => signedIn
  .map((who): Seat => ({type: 'signedIn', who, isApproving: isApproving && who.name === before.name}))
  .orElse(isApproving ? goneWhileApproving : signedOut);

const reread = (held: Seat, signedIn: Maybe<KeptSignIn>, goneWhileApproving: Seat): Seat =>
  unions.caseOf(held, 'type', {
    signingIn: (seat): Seat => seat,
    signedIn: (seat): Seat => seatedAgain(seat, signedIn, goneWhileApproving),
    signedOut: (): Seat => seated(signedIn, signedOut),
    justSignedOut: (): Seat => seated(signedIn, signedOut)
  });

const permissionIn = (seat: Seat, wanted: Permission): FriendsPermission => unions.someCaseOf(seat, 'type', {
  signedIn: ({who, isApproving}): FriendsPermission => {
    if (isApproving) return 'beingGiven';
    return permissions.include(who.permissions, wanted) ? 'given' : 'notGiven';
  }
}).orElse('notGiven');

export type WhySignedOut = NotSignedIn | 'declined' | 'anotherPlayer' | 'signedOutMeanwhile' | StorageRefusal;

export type WhyNotSignedIn = Exclude<WhySignedOut, 'anotherPlayer'>;

type Lichess = {readonly lichess: string; readonly returnTo: string};

export type GameAsked = {readonly level: number; readonly color: ColorAsked; readonly clock?: Clock};

export type FriendAsked = {
  readonly friend: string;
  readonly isListed: boolean;
  readonly color: ColorAsked;
  readonly clock?: Clock;
};

export type MoveMade = {readonly id: string; readonly move: Move};

export type LineSaid = {readonly id: string; readonly words: string};

type GameNamed = {readonly id: string; readonly lichess: string};

export type PlayersGame = StartedGame & {readonly player: string};

export type GameFollowed = {readonly id: string; readonly shown: () => readonly ChatLine[]};

export type ChatAsked = {readonly id: string; readonly opponent: string};

type NotAsked = 'signedOut' | 'signInEnded';

type HeardIn = {readonly type: 'heardIn'; readonly tab: 'this' | 'another'};

export type ChallengesHeard = ChallengesNews | HeardIn;

type Followed<News> = {
  readonly listens: (who: KeptSignIn, hears: (news: News) => void, stopping: AbortSignal) => () => void;
  readonly isTheLast: (news: News) => boolean;
  readonly tell: (news: News) => void;
  readonly stopping: AbortSignal;
  readonly noMoreComes: () => void;
};

type Waiting = Pick<Followed<GameNews>, 'tell'> & {readonly following: GameNamed; readonly waiting: AbortSignal};

type FollowedInTurn<News> = Pick<Followed<News>, 'listens' | 'isTheLast' | 'tell'> & {
  readonly turnOf: (who: KeptSignIn) => string;
  readonly inTab: (tab: 'this' | 'another') => void;
};

const isTheLast = (news: GameNews): boolean => unions.caseOf(news, 'type', {
  position: ({ending}): boolean => has(ending),
  chat: (): boolean => false,
  chatAskedFor: (): boolean => false,
  behind: (): boolean => false,
  followedBy: (): boolean => false,
  notFound: (): boolean => true,
  tooFast: (): boolean => true,
  notStandard: (): boolean => true,
  unreadable: (): boolean => true,
  signInEnded: (): boolean => true
});

export type TripFailed =
  | {readonly trip: 'signIn'; readonly why: WhyNotSignedIn}
  | {readonly trip: 'approval'; readonly why: WhySignedOut}
  | {readonly trip: 'notFromThisTab'; readonly why: WhySignedOut};

type Arrived = {
  readonly from?: string;
  readonly signedIn: Result.Async<SignedIn, TripFailed>;
};

export type PlayerSignIn = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly onSignInEnded: (heard: () => void) => () => void;
  readonly now: () => Seat;
  readonly leaves: (
    trip: Lichess & {readonly from: string; readonly keep: boolean}
  ) => Result.Async<string, WhyNotLeft>;
  readonly comesBack: (search: string, lichess: Lichess) => Maybe<Arrived>;
  readonly startsComputerGame: (
    asked: GameAsked & {readonly lichess: string}
  ) => Result.Async<PlayersGame, WhyNotStarted>;
  readonly playsMove: (made: MoveMade & {readonly lichess: string}) => Result.Async<void, WhyNotTaken>;
  readonly resignsGame: (asked: GameNamed) => Result.Async<void, WhyNotTaken>;
  readonly agreesToADraw: (asked: GameNamed) => Result.Async<void, WhyNotTaken>;
  readonly declinesADraw: (asked: GameNamed) => Result.Async<void, WhyNotTaken>;
  readonly saysInTheGame: (said: LineSaid & {readonly lichess: string}) => Result.Async<void, WhyNotTaken>;
  readonly followsGame: (
    asked: GameFollowed & {readonly lichess: string}, tell: (news: GameNews) => void
  ) => () => void;
  readonly readsChatWhileWaiting: (
    asked: ChatAsked & {readonly lichess: string}, tell: (news: GameNews) => void
  ) => () => void;
  readonly hearsChallenges: (
    asked: {readonly lichess: string}, tell: (news: ChallengesHeard) => void
  ) => () => void;
  readonly acceptsChallenge: (asked: GameNamed) => Result.Async<void, WhyNotAnswered>;
  readonly declinesChallenge: (
    asked: GameNamed & {readonly reason?: DeclineReason}
  ) => Result.Async<void, WhyNotAnswered>;
  readonly challengesAFriend: (
    asked: FriendAsked & {readonly lichess: string}, tell: (news: ChallengeNews) => void
  ) => () => void;
  readonly listsGames: (
    asked: {readonly lichess: string; readonly leaving: AbortSignal}
  ) => Result.Async<GamesListed, WhyNotListed>;
  readonly isAChilds: (lichess: string) => Result.Async<boolean, WhyNotKnown | 'signedOut'>;
  readonly friendsPermission: (wanted: Permission) => FriendsPermission;
  readonly listsFriends: (
    asked: {readonly lichess: string; readonly leaving: AbortSignal}
  ) => Result.Async<FriendsListed, WhyNoFriends | 'signedOut'>;
  readonly lastPlayedWith: (
    asked: {readonly lichess: string; readonly friend: string; readonly leaving: AbortSignal}
  ) => Result.Async<Maybe<number>, WhyNotKnown | 'signedOut'>;
  readonly seesFriends: (
    asked: {readonly lichess: string; readonly names: readonly string[]; readonly leaving: AbortSignal}
  ) => Result.Async<NowByName, WhyNotSeen>;
  readonly findsPlayers: (
    asked: {readonly lichess: string; readonly term: string; readonly leaving: AbortSignal}
  ) => Result.Async<readonly string[], WhyNotFound>;
  readonly ratesPlayers: (
    asked: {readonly lichess: string; readonly names: readonly string[]; readonly leaving: AbortSignal}
  ) => Result.Async<RatedByName, WhyNotFound>;
  readonly followsPlayer: (
    asked: {readonly lichess: string; readonly name: string}
  ) => Result.Async<void, WhyNotFollowed | 'signedOut'>;
  readonly signsOut: (lichess: string) => void;
  readonly signsOutToLeave: (lichess: string) => Result.Async<void, never>;
};

export const playerSignIn = (page: Page): PlayerSignIn => {
  const read = (): Maybe<KeptSignIn> => keptSignIn.readFrom(page, Date.now());
  const player = store<Player, SeatChange>({slice: {
    initial: {seat: seated(read(), signedOut)},
    reduce: (held, change) => unions.caseOf(change, 'type', {
      answered: ({search}): Player => ({...held, answered: search}),
      asking: (): Player => ({...held, seat: signingIn}),
      approving: (): Player => ({...held, seat: approving(held.seat)}),
      settled: ({signedIn}): Player => ({...held, seat: seated(signedIn, signedOut)}),
      signedOut: (): Player => ({...held, seat: left(held.seat)}),
      reread: ({signedIn}): Player => ({...held, seat: reread(held.seat, signedIn, signedOut)}),
      signInEnded: ({signedIn, refusedToken}): Player =>
        ({...held, seat: reread(held.seat, signedIn, signingIn), refusedToken})
    })
  }});
  const rest = minuteOfRest();
  const lichessRequests = requests(rest);
  const readAgain = (): void => player.dispatch(seatChange.reread(read()));

  const tokenRefused = (token: string): void => {
    keptSignIn.forgetTokenIn(page, token);
    player.dispatch(seatChange.signInEnded(read(), token));
  };

  const signedInAgain = ({name, token}: KeptSignIn): Maybe<KeptSignIn> =>
    unions.someCaseOf(player.state.seat, 'type', {signedIn: ({who}): KeptSignIn => who})
      .mBind(who => maybe(who.name === name && who.token !== token ? who : undefined));

  const followsAs = <News extends {readonly type: string}>(who: KeptSignIn, followed: Followed<News>): void => {
    const {listens, isTheLast, tell, stopping, noMoreComes} = followed;
    const hears = (news: News): void => {
      tell(news);
      if (isTheLast(news)) noMoreComes();
    };
    const stops = listens(who, news => {
      if (news.type !== 'signInEnded') return hears(news);
      tokenRefused(who.token);
      signedInAgain(who).either(again => followsAs(again, followed), () => hears(news));
    }, stopping);
    stopping.addEventListener('abort', stops);
  };

  const followsInTurn = <News extends {readonly type: string}>(
    {turnOf, inTab, ...followed}: FollowedInTurn<News>
  ): () => void => unions.someCaseOf(player.state.seat, 'type', {
    signedIn: ({who}): () => void => oneTab.follows({locks: page.navigator.locks, name: turnOf(who)}, {
      follow: noMoreComes => {
        const leaving = new AbortController();
        inTab('this');
        followsAs(who, {...followed, stopping: leaving.signal, noMoreComes});
        return () => leaving.abort();
      },
      waits: () => inTab('another')
    })
  }).orElse(() => undefined);

  const asThePlayer = <T, Why>(
    asks: (who: KeptSignIn) => Result.Async<T, Why | NotAsked>
  ): Result.Async<T, Why | NotAsked> => unions.someCaseOf(player.state.seat, 'type', {
    signedIn: ({who}): Result.Async<T, Why | NotAsked> => asks(who).onFailure(why => {
      if (why === 'signInEnded') tokenRefused(who.token);
    })
  }).orElse(asyncFailure<Why | NotAsked, T>('signedOut'));

  const readsAsThePlayer = <T, Why>(
    asks: (who: KeptSignIn) => Result.Async<T, Why | NotAsked>
  ): Result.Async<T, Why | NotAsked> => {
    const readsAs = (who: KeptSignIn): Result.Async<T, Why | NotAsked> => asks(who).or(why => {
      if (why !== 'signInEnded') return asyncFailure<Why | NotAsked, T>(why);
      tokenRefused(who.token);
      return signedInAgain(who).map(readsAs).orElse(asyncFailure<Why | NotAsked, T>(why));
    });
    return asThePlayer<T, Why>(readsAs);
  };

  const isStillSeated = ({name}: KeptSignIn): boolean => unions.someCaseOf(player.state.seat, 'type', {
    signedIn: ({who}): boolean => who.name === name
  }).orElse(false);

  const challengesAs = (
    who: KeptSignIn,
    {color, ...asked}: FriendAsked & {readonly lichess: string},
    tell: (news: ChallengeNews) => void
  ): () => void => {
    const side = sideToPlay.from(color, page.crypto);
    const letsGo = challenge.send({...asked, side, lichessRequests, token: who.token}, news => {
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

  const isAChilds = (lichess: string): Result.Async<boolean, WhyNotKnown | 'signedOut'> =>
    readsAsThePlayer<boolean, WhyNotKnown>(({token, isAChilds: known}) => maybe(known).either(
      answer => asyncSuccess<boolean, WhyNotKnown>(answer),
      () => account.isAChilds({lichessRequests, lichess, token}).onSuccess(answer => {
        keptSignIn.learnIn(page, {token, isAChilds: answer});
        readAgain();
      })
    ));

  // Lichess leaves chat out of a child's game stream; its /chat answer does not check
  const readsChat = (
    {following: {id, lichess}, tell, waiting: leaving}: Waiting
  ): Result.Async<readonly Said[], WhyNotWhole | 'withheld'> => isAChilds(lichess)
    .onSuccess(isTheChilds => {
      if (not(isTheChilds || leaving.aborted)) tell({type: 'chatAskedFor'});
    })
    .mBind(isTheChilds => isTheChilds
      ? asyncFailure<WhyNotWhole | 'withheld', readonly Said[]>('withheld')
      : readsAsThePlayer<readonly Said[], WhyNotKnown>(({token}) =>
        gameChat.read({lichessRequests, lichess, token, id, leaving})));

  const readsTheChatOnce = ({following, tell, waiting}: Waiting, names: Names): void => followedChat({
    reads: () => readsChat({following, tell, waiting}),
    tell: ({lines, ...heard}) => tell({type: 'chat', lines: gameChat.between(names, lines), ...heard}),
    leaving: waiting
  }).opened([]);

  const keeps = (lichess: string, signedIn: SignedIn, keep: boolean): Result.Async<SignedIn, WhyNotSignedIn> => {
    const replaced = keptSignIn.tokensIn(page);
    return keptSignIn.writeTo(page, signedIn, keep).either(
      () => {
        account.signOut(lichess, replaced);
        return asyncSuccess<SignedIn, WhyNotSignedIn>(signedIn);
      },
      why => {
        account.signOut(lichess, [signedIn.token]);
        return asyncFailure<WhyNotSignedIn, SignedIn>(why);
      }
    );
  };

  const unlessSignedOut = (why: NotSignedIn): WhyNotSignedIn => {
    readAgain();
    if (has(keptSignIn.tokensIn(page))) return why;
    return unions.someCaseOf(player.state.seat, 'type', {
      signedOut: (): WhyNotSignedIn => 'signedOutMeanwhile', justSignedOut: (): WhyNotSignedIn => 'signedOutMeanwhile'
    }).orElse(why);
  };

  const forTheSignIn = (lichess: string, signedIn: SignedIn): Result.Async<SignedIn, WhyNotSignedIn> => {
    readAgain();
    const signedOutMeanwhile = (): Result.Async<SignedIn, WhyNotSignedIn> => {
      account.signOut(lichess, [signedIn.token]);
      return asyncFailure('signedOutMeanwhile');
    };
    return unions.caseOf(player.state.seat, 'type', {
      signingIn: (): Result.Async<SignedIn, WhyNotSignedIn> => asyncSuccess(signedIn),
      signedIn: (): Result.Async<SignedIn, WhyNotSignedIn> => asyncSuccess(signedIn),
      signedOut: signedOutMeanwhile,
      justSignedOut: signedOutMeanwhile
    });
  };

  const forTheSeat = (lichess: string, signedIn: SignedIn): Result.Async<SignedIn, WhySignedOut> => {
    readAgain();
    const refused = (why: WhySignedOut): Result.Async<SignedIn, WhySignedOut> => {
      account.signOut(lichess, [signedIn.token]);
      return asyncFailure(why);
    };
    return unions.caseOf(player.state.seat, 'type', {
      signingIn: (): Result.Async<SignedIn, WhySignedOut> => asyncSuccess(signedIn),
      signedIn: ({who}): Result.Async<SignedIn, WhySignedOut> =>
        who.name === signedIn.name ? asyncSuccess(signedIn) : refused('anotherPlayer'),
      signedOut: (): Result.Async<SignedIn, WhySignedOut> => refused('signedOutMeanwhile'),
      justSignedOut: (): Result.Async<SignedIn, WhySignedOut> => refused('signedOutMeanwhile')
    });
  };

  const answered = <Why extends WhySignedOut>(
    back: Back, {lichess, returnTo}: Lichess,
    seated: (lichess: string, signedIn: SignedIn) => Result.Async<SignedIn, Why>
  ): Result.Async<SignedIn, Why | WhyNotSignedIn> =>
    unions.caseOf(back, 'type', {
      approved: ({code, secret, keep, permissions: given}): Result.Async<SignedIn, Why | WhyNotSignedIn> => {
        player.dispatch(back.wasSignedIn ? seatChange.approving() : seatChange.asking());
        return account.signIn({lichess, code, secret, returnTo, permissions: given, now: Date.now()})
          .or(why => asyncFailure<Why | WhyNotSignedIn, SignedIn>(unlessSignedOut(why)))
          .mBind((signedIn): Result.Async<SignedIn, Why | WhyNotSignedIn> => seated(lichess, signedIn))
          .mBind((signedIn): Result.Async<SignedIn, Why | WhyNotSignedIn> => keeps(lichess, signedIn, keep))
          .onComplete(() => {
            player.dispatch(seatChange.settled(read()));
            page.dispatchEvent(new Event(lichessAnswered));
          });
      },
      declined: ({type}): Result.Async<SignedIn, Why | WhyNotSignedIn> => asyncFailure(type),
      refused: ({type}): Result.Async<SignedIn, Why | WhyNotSignedIn> => asyncFailure(type)
    });

  const tokensForgotten = (): readonly string[] => {
    const tokens = keptSignIn.tokensIn(page);
    keptSignIn.forgetIn(page);
    player.dispatch(seatChange.signedOut());
    return tokens;
  };

  return {
    subscribe: changed => {
      const stopHearing = player.subscribe(() => changed());
      page.addEventListener('storage', readAgain);
      page.addEventListener(lichessAnswered, readAgain);
      return () => {
        page.removeEventListener('storage', readAgain);
        page.removeEventListener(lichessAnswered, readAgain);
        stopHearing();
      };
    },
    onSignedOut: heard => player.subscribe((previous, current) => {
      const {seat} = current();
      if (seat !== previous.seat) unions.someCaseOf(seat, 'type', {justSignedOut: (): void => heard()});
    }),
    onSignInEnded: heard => player.subscribe((previous, current) => {
      const {seat, refusedToken} = current();
      if (refusedToken !== previous.refusedToken) unions.someCaseOf(seat, 'type', {
        signedOut: (): void => heard(), justSignedOut: (): void => heard()
      });
    }),
    now: () => player.state.seat,
    leaves: trip => keptSignIn.hasRoomIn(page, trip.keep).either(
      () => roundTrip.leavingFrom(page, {
        ...trip, player: unions.someCaseOf(player.state.seat, 'type', {signedIn: ({who}): string => who.name})
      }),
      why => asyncFailure<WhyNotLeft, string>(why)
    ),
    comesBack: (search, lichess) => maybe(search === player.state.answered ? undefined : search)
      .mBind(answer => roundTrip.backTo(page, answer))
      .map(back => {
        player.dispatch(seatChange.answered(search));
        const fromThisTab = maybe(back.from).map((): boolean => true).orElse(false);
        const signedIn = back.wasSignedIn
          ? answered(back, lichess, forTheSeat).or(why => asyncFailure<TripFailed, SignedIn>(
            fromThisTab ? {trip: 'approval', why} : {trip: 'notFromThisTab', why}))
          : answered(back, lichess, forTheSignIn).or(why => asyncFailure<TripFailed, SignedIn>(
            fromThisTab ? {trip: 'signIn', why} : {trip: 'notFromThisTab', why}));
        return {from: back.from, signedIn};
      }),
    startsComputerGame: ({color, ...asked}) => asThePlayer<PlayersGame, WhyNotStarted>(({token, name}) =>
      onlineGame.startAgainstTheComputer({...asked, side: sideToPlay.from(color, page.crypto), lichessRequests, token})
        .map((started): PlayersGame => ({...started, player: name}))),
    playsMove: made => asThePlayer<void, WhyNotTaken>(({token}) =>
      onlineGame.play({...made, lichessRequests, token})),
    resignsGame: asked => asThePlayer<void, WhyNotTaken>(({token}) =>
      onlineGame.resign({...asked, lichessRequests, token})),
    agreesToADraw: asked => asThePlayer<void, WhyNotTaken>(({token}) =>
      onlineGame.agreesToADraw({...asked, lichessRequests, token})),
    declinesADraw: asked => asThePlayer<void, WhyNotTaken>(({token}) =>
      onlineGame.declinesADraw({...asked, lichessRequests, token})),
    saysInTheGame: said => asThePlayer<void, WhyNotTaken>(({token}) =>
      onlineGame.say({...said, lichessRequests, token})),
    followsGame: (following, tell) => followsInTurn<GameNews>({
      turnOf: () => `chess-game:${following.id}`,
      inTab: tab => tell({type: 'followedBy', tab}),
      listens: ({token, name}, hears, stopping) => followedGame.listen({
        ...following, token, player: name, rest,
        readsChat: () => readsChat({following, tell: hears, waiting: stopping})
      }, hears),
      isTheLast,
      tell
    }),
    readsChatWhileWaiting: ({opponent, ...following}, tell) => unions.someCaseOf(player.state.seat, 'type', {
      signedIn: ({who}): () => void => {
        const waiting = new AbortController();
        readsTheChatOnce({following, tell, waiting: waiting.signal}, {player: who.name, opponent});
        return () => waiting.abort();
      }
    }).orElse(() => undefined),
    hearsChallenges: (asked, tell) => followsInTurn<ChallengesNews>({
      turnOf: ({name}) => `chess-challenges:${name.toLowerCase()}`,
      inTab: tab => tell({type: 'heardIn', tab}),
      listens: ({token, name}, hears) => incomingChallenges.listen({...asked, token, player: name, rest}, hears),
      isTheLast: ({type}) => type === 'signInEnded',
      tell
    }),
    acceptsChallenge: asked => asThePlayer<void, WhyNotAnswered>(({token}) =>
      challengeAnswers.accept({...asked, lichessRequests, token})),
    declinesChallenge: asked => asThePlayer<void, WhyNotAnswered>(({token}) =>
      challengeAnswers.decline({...asked, lichessRequests, token})),
    challengesAFriend: (asked, tell) => unions.someCaseOf(player.state.seat, 'type', {
      signedIn: ({who}): () => void => challengesAs(who, asked, tell)
    }).either(letsGo => letsGo, () => {
      tell({type: 'notSent', why: 'signedOut'});
      return () => undefined;
    }),
    listsGames: asked => readsAsThePlayer<GamesListed, WhyNotListed>(({token, name}) =>
      gamesOnLichess.list({...asked, lichessRequests, token, name})),
    isAChilds,
    friendsPermission: wanted => permissionIn(player.state.seat, wanted),
    listsFriends: asked => readsAsThePlayer<FriendsListed, WhyNoFriends>(({token}) =>
      friendsOnLichess.list({...asked, lichessRequests, token})),
    lastPlayedWith: asked => readsAsThePlayer<Maybe<number>, WhyNotKnown>(({token, name}) =>
      friendsOnLichess.lastPlayedWith({...asked, lichessRequests, token, name})),
    seesFriends: asked => friendsOnLichess.see({...asked, lichessRequests}),
    findsPlayers: asked => playersOnLichess.find({...asked, lichessRequests}),
    ratesPlayers: asked => playersOnLichess.rate({...asked, lichessRequests}),
    followsPlayer: asked => asThePlayer<void, WhyNotFollowed>(({token}) =>
      friendsOnLichess.follow({...asked, lichessRequests, token})),
    signsOut: lichess => {
      account.signOut(lichess, tokensForgotten());
    },
    signsOutToLeave: lichess => account.signOutToLeave(lichess, tokensForgotten())
  };
};
