import {FC, PropsWithChildren, ReactNode, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {Maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {unions} from '@components/unions';
import type {LichessBrowser} from './lichessBrowser';
import {playerSession, type SignInState, type TripFailure} from './playerSession';
import {LichessPlayer, PlayerContext} from './playerContext';

type LichessNeeds = {
  readonly browser: LichessBrowser;
  readonly hearsOfStorage: (tell: () => void) => () => void;
  readonly lichess: string;
  readonly returnTo: string;
  readonly from: string;
  readonly search: string;
  readonly goesBackTo: (from?: string) => void;
  readonly onTripFailed: (failure: TripFailure & {readonly isSignedIn: boolean}) => void;
  readonly onSignInEnded: () => void;
};

type PlayerProviderProps = PropsWithChildren<{readonly needs: LichessNeeds}>;

const signedInOnceSettled = (signInState: SignInState): Maybe<boolean> => unions.someCaseOf(signInState, {
  signedIn: (): boolean => true, signedOut: (): boolean => false, justSignedOut: (): boolean => false
});

export const PlayerProvider: FC<PlayerProviderProps> = ({needs, children}) => {
  const {browser, lichess, returnTo, from, search} = needs;
  const hydrated = useHydration();
  const [session] = useState(() => playerSession(browser, needs.hearsOfStorage));
  const signInState = useSyncExternalStore(session.subscribe, session.now, session.now);
  const signInEnded = useEffectEvent(() => needs.onSignInEnded());

  useEffect(() => session.onSignInEnded(() => signInEnded()), [session]);

  const tripFailed = (failure: TripFailure): void => {
    signedInOnceSettled(session.now()).map(isSignedIn => needs.onTripFailed({...failure, isSignedIn}));
  };

  const comeBack = useEffectEvent(() => {
    session.comesBack(search, {lichess, returnTo}).map(back => {
      needs.goesBackTo(back.from);
      back.signIn.onFailure(tripFailed);
    });
  });

  useEffect(() => comeBack(), [search]);

  const lichessPlayer = useMemo((): LichessPlayer => ({
    signedInAs: () => unions.someCaseOf(session.now(), {signedIn: ({who}): string => who.name}),
    onSignedOut: session.onSignedOut,
    whenSignedIn: show => unions.someCaseOf(signInState, {
      signedIn: ({who}): ReactNode => hydrated && show(who)
    }).orElse(null),
    whenSigningIn: show => unions.someCaseOf(signInState, {
      signingIn: (): ReactNode => show()
    }).orElse(null),
    whenSignedOut: show => unions.caseOf(signInState, {
      signedOut: (): ReactNode => show({justNow: false}),
      justSignedOut: (): ReactNode => show({justNow: true}),
      signingIn: (): ReactNode => null,
      signedIn: (): ReactNode => not(hydrated) && show({justNow: false})
    }),
    leavesForLichess: keep => session.leaves({lichess, returnTo, from, keep})
      .map(address => browser.location.assign(address)),
    startsComputerGame: terms => session.startsComputerGame({...terms, lichess}),
    playsMove: move => session.playsMove({...move, lichess}),
    resignsGame: id => session.resignsGame({id, lichess}),
    agreesToADraw: id => session.agreesToADraw({id, lichess}),
    declinesADraw: id => session.declinesADraw({id, lichess}),
    saysInTheGame: line => session.saysInTheGame({...line, lichess}),
    followsGame: (game, tell) => session.followsGame({...game, lichess}, tell),
    readsChatWhileWaiting: (chat, tell) => session.readsChatWhileWaiting({...chat, lichess}, tell),
    hearsChallenges: tell => session.hearsChallenges({lichess}, tell),
    acceptsChallenge: id => session.acceptsChallenge({id, lichess}),
    declinesChallenge: (id, reason) => session.declinesChallenge({id, lichess, reason}),
    challengesAFriend: (terms, tell) => session.challengesAFriend({...terms, lichess}, tell),
    listsGames: leaving => session.listsGames({lichess, leaving}),
    friendsPermission: session.friendsPermission,
    listsFriends: leaving => session.listsFriends({lichess, leaving}),
    lastPlayedWith: (friend, leaving) => session.lastPlayedWith({lichess, friend, leaving}),
    seesFriends: (names, leaving) => session.seesFriends({lichess, names, leaving}),
    findsPlayers: (term, leaving) => session.findsPlayers({lichess, term, leaving}),
    ratesPlayers: (names, leaving) => session.ratesPlayers({lichess, names, leaving}),
    followsPlayer: name => session.followsPlayer({lichess, name}),
    signsOut: () => session.signsOut(lichess),
    signsOutOfBoth: () => {
      session.signsOutToLeave(lichess).onComplete(() => browser.location.assign(`${lichess}/logout`));
    }
  }), [browser, from, hydrated, lichess, returnTo, signInState, session]);
  return <PlayerContext.Provider value={lichessPlayer}>{children}</PlayerContext.Provider>;
};
