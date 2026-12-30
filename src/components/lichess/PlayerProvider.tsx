import {FC, PropsWithChildren, ReactNode, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {Maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {unions} from '@components/unions';
import type {LichessBrowser} from './lichessBrowser';
import {playerSession} from './playerSession';
import {friendsPermission, type SignInState, type TripFailure} from './signIn';
import {PlayerActsContext} from './playerActsContext';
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

const settledSignedIn = (signInState: SignInState): Maybe<boolean> => unions.someCaseOf(signInState, {
  signedIn: (): boolean => true, signedOut: (): boolean => false, justSignedOut: (): boolean => false
});

export const PlayerProvider: FC<PlayerProviderProps> = ({needs, children}) => {
  const {browser, lichess, returnTo, from, search} = needs;
  const hydrated = useHydration();
  const [session] = useState(() => playerSession(browser, needs.hearsOfStorage, {lichess, returnTo}));
  const signInState = useSyncExternalStore(session.subscribe, session.now, session.now);
  const signInEnded = useEffectEvent(() => needs.onSignInEnded());

  useEffect(() => session.onSignInEnded(() => signInEnded()), [session]);

  const tripFailed = (failure: TripFailure): void => {
    settledSignedIn(session.now()).map(isSignedIn => needs.onTripFailed({...failure, isSignedIn}));
  };

  const comeBack = useEffectEvent(() => {
    session.comesBack(search).map(back => {
      needs.goesBackTo(back.from);
      back.signIn.onFailure(tripFailed);
    });
  });

  useEffect(() => comeBack(), [search]);

  useEffect(() => session.readsAgain(), [session]);

  const lichessPlayer = useMemo((): LichessPlayer => ({
    playsMove: session.acts.playsMove,
    resignsGame: session.acts.resignsGame,
    agreesToDraw: session.acts.agreesToDraw,
    declinesDraw: session.acts.declinesDraw,
    signedInAs: () => unions.someCaseOf(session.now(), {signedIn: ({who}): string => who.name}),
    friendsPermission: wanted => friendsPermission.heldIn(session.now(), wanted),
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
    leavesForLichess: keep => session.leaves({from, keep})
      .map(address => browser.location.assign(address)),
    signsOut: session.signsOut,
    signsOutOfBoth: () => {
      session.signsOutToLeave().onComplete(() => browser.location.assign(`${lichess}/logout`));
    }
  }), [browser, from, hydrated, lichess, signInState, session]);
  return <PlayerContext.Provider value={lichessPlayer}>
    <PlayerActsContext.Provider value={session.acts}>{children}</PlayerActsContext.Provider>
  </PlayerContext.Provider>;
};
