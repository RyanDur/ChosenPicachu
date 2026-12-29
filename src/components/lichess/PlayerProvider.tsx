import {FC, PropsWithChildren, ReactNode, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {Maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {unions} from '@components/unions';
import type {Browser} from './browser';
import {playerSignIn, type Seat, type TripFailed} from './playerSignIn';
import {LichessPlayer, PlayerContext} from './playerContext';

type LichessNeeds = {
  readonly browser: Browser;
  readonly hearsOfStorage: (tell: () => void) => () => void;
  readonly lichess: string;
  readonly returnTo: string;
  readonly from: string;
  readonly search: string;
  readonly goesBackTo: (from?: string) => void;
  readonly onTripFailed: (failed: TripFailed & {readonly isSignedIn: boolean}) => void;
  readonly onSignInEnded: () => void;
};

type PlayerProviderProps = PropsWithChildren<{readonly needs: LichessNeeds}>;

const signedInOnceSettled = (seat: Seat): Maybe<boolean> => unions.someCaseOf(seat, {
  signedIn: (): boolean => true, signedOut: (): boolean => false, justSignedOut: (): boolean => false
});

export const PlayerProvider: FC<PlayerProviderProps> = ({needs, children}) => {
  const {browser, lichess, returnTo, from, search} = needs;
  const hydrated = useHydration();
  const [signIn] = useState(() => playerSignIn(browser, needs.hearsOfStorage));
  const seat = useSyncExternalStore(signIn.subscribe, signIn.now, signIn.now);
  const signInEnded = useEffectEvent(() => needs.onSignInEnded());

  useEffect(() => signIn.onSignInEnded(() => signInEnded()), [signIn]);

  const tripFailed = (failed: TripFailed): void => {
    signedInOnceSettled(signIn.now()).map(isSignedIn => needs.onTripFailed({...failed, isSignedIn}));
  };

  const comeBack = useEffectEvent(() => {
    signIn.comesBack(search, {lichess, returnTo}).map(back => {
      needs.goesBackTo(back.from);
      back.signedIn.onFailure(tripFailed);
    });
  });

  useEffect(() => comeBack(), [search]);

  const lichessPlayer = useMemo((): LichessPlayer => ({
    signedInAs: () => unions.someCaseOf(signIn.now(), {signedIn: ({who}): string => who.name}),
    onSignedOut: signIn.onSignedOut,
    whenSignedIn: show => unions.someCaseOf(seat, {
      signedIn: ({who}): ReactNode => hydrated && show(who)
    }).orElse(null),
    whenSigningIn: show => unions.someCaseOf(seat, {
      signingIn: (): ReactNode => show()
    }).orElse(null),
    whenSignedOut: show => unions.caseOf(seat, {
      signedOut: (): ReactNode => show({justNow: false}),
      justSignedOut: (): ReactNode => show({justNow: true}),
      signingIn: (): ReactNode => null,
      signedIn: (): ReactNode => not(hydrated) && show({justNow: false})
    }),
    leavesForLichess: keep => signIn.leaves({lichess, returnTo, from, keep})
      .map(address => browser.location.assign(address)),
    startsComputerGame: asked => signIn.startsComputerGame({...asked, lichess}),
    playsMove: made => signIn.playsMove({...made, lichess}),
    resignsGame: id => signIn.resignsGame({id, lichess}),
    agreesToADraw: id => signIn.agreesToADraw({id, lichess}),
    declinesADraw: id => signIn.declinesADraw({id, lichess}),
    saysInTheGame: said => signIn.saysInTheGame({...said, lichess}),
    followsGame: (followed, tell) => signIn.followsGame({...followed, lichess}, tell),
    readsChatWhileWaiting: (asked, tell) => signIn.readsChatWhileWaiting({...asked, lichess}, tell),
    hearsChallenges: tell => signIn.hearsChallenges({lichess}, tell),
    acceptsChallenge: id => signIn.acceptsChallenge({id, lichess}),
    declinesChallenge: (id, reason) => signIn.declinesChallenge({id, lichess, reason}),
    challengesAFriend: (asked, tell) => signIn.challengesAFriend({...asked, lichess}, tell),
    listsGames: leaving => signIn.listsGames({lichess, leaving}),
    friendsPermission: signIn.friendsPermission,
    listsFriends: leaving => signIn.listsFriends({lichess, leaving}),
    lastPlayedWith: (friend, leaving) => signIn.lastPlayedWith({lichess, friend, leaving}),
    seesFriends: (names, leaving) => signIn.seesFriends({lichess, names, leaving}),
    findsPlayers: (term, leaving) => signIn.findsPlayers({lichess, term, leaving}),
    ratesPlayers: (names, leaving) => signIn.ratesPlayers({lichess, names, leaving}),
    followsPlayer: name => signIn.followsPlayer({lichess, name}),
    signsOut: () => signIn.signsOut(lichess),
    signsOutOfBoth: () => {
      signIn.signsOutToLeave(lichess).onComplete(() => browser.location.assign(`${lichess}/logout`));
    }
  }), [browser, from, hydrated, lichess, returnTo, seat, signIn]);
  return <PlayerContext.Provider value={lichessPlayer}>{children}</PlayerContext.Provider>;
};
