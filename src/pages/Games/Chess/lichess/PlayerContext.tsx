import {
  FC, PropsWithChildren, ReactNode, useCallback, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore
} from 'react';
import {useHref, useLocation, useNavigate} from 'react-router';
import {maybe, not} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {useHydrated} from '@components';
import {unions} from '@components/unions';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {usePage} from '@page';
import {approvalNotGiven} from './approvalNotGiven';
import {playerSignIn, WhySignedOut} from './playerSignIn';
import {signInNotKept} from './signInNotKept';
import {ThePlayer} from './thePlayer';

const said: Record<WhySignedOut | 'signInEnded', string> = {
  signInEnded: 'Your Lichess sign-in has ended. Sign in again.',
  declined: 'You said no on Lichess, so you are still signed out.',
  silent: 'Lichess did not answer, so you are still signed out. Try again in a minute.',
  busy: 'Lichess is busy, so you are still signed out. Try again in a minute.',
  refused: 'Lichess could not sign you in. Try again.',
  anotherPlayer: approvalNotGiven.anotherPlayer,
  ...signInNotKept
};

export const PlayerContext: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const hydrated = useHydrated();
  const {lichessDomain: lichess} = useEnvironment();
  const returnTo = `${page.origin}${useHref(Paths.games)}`;
  const {pathname, search, hash} = useLocation();
  const from = `${pathname}${search}${hash}`;
  const navigate = useNavigate();
  const dispatchBanner = useBannerDispatch();
  const [signIn] = useState(() => playerSignIn(page));
  const seat = useSyncExternalStore(signIn.subscribe, signIn.now, signIn.now);

  const sayWhySignedOut = useCallback((why: keyof typeof said): void => {
    const say = (): void => dispatchBanner(bannerChange.raised(said[why]));
    unions.someCaseOf(signIn.now(), 'type', {signedOut: (): void => say(), justSignedOut: (): void => say()});
  }, [dispatchBanner, signIn]);

  const sayWhyNotApproved = useCallback((why: WhySignedOut): void => {
    if (why !== 'declined') unions.someCaseOf(signIn.now(), 'type', {
      signedIn: (): void => dispatchBanner(bannerChange.raised(approvalNotGiven[why]))
    });
  }, [dispatchBanner, signIn]);

  const sayWhenSignInEnded = useCallback((why: string): void => {
    if (why === 'signInEnded') sayWhySignedOut(why);
  }, [sayWhySignedOut]);

  const comeBack = useEffectEvent(() => {
    signIn.comesBack(search, {lichess, returnTo}).map(back => {
      void navigate(maybe(back.from).orElse(Paths.games), {replace: true});
      back.signedIn.onFailure(why => {
        sayWhySignedOut(why);
        if (back.wasSignedIn) sayWhyNotApproved(why);
      });
    });
  });

  useEffect(() => comeBack(), [search]);

  const thePlayer = useMemo((): ThePlayer => ({
    signedInAs: () => unions.someCaseOf(signIn.now(), 'type', {signedIn: ({who}): string => who.name}),
    onSignedOut: signIn.onSignedOut,
    whenSignedIn: show => unions.someCaseOf(seat, 'type', {
      signedIn: ({who}): ReactNode => hydrated && show(who)
    }).orElse(null),
    whenSigningIn: show => unions.someCaseOf(seat, 'type', {
      signingIn: (): ReactNode => show()
    }).orElse(null),
    whenSignedOut: show => unions.caseOf(seat, 'type', {
      signedOut: (): ReactNode => show({justNow: false}),
      justSignedOut: (): ReactNode => show({justNow: true}),
      signingIn: (): ReactNode => null,
      signedIn: (): ReactNode => not(hydrated) && show({justNow: false})
    }),
    leavesForLichess: keep => signIn.leaves({lichess, returnTo, from, keep})
      .map(address => page.location.assign(address)),
    startsComputerGame: asked => signIn.startsComputerGame({...asked, lichess}).onFailure(sayWhenSignInEnded),
    playsMove: made => signIn.playsMove({...made, lichess}).onFailure(sayWhenSignInEnded),
    resignsGame: id => signIn.resignsGame({id, lichess}).onFailure(sayWhenSignInEnded),
    followsComputerGame: (id, tell) => signIn.followsComputerGame({id, lichess}, news => {
      sayWhenSignInEnded(news.type);
      tell(news);
    }),
    listsGames: leaving => signIn.listsGames({lichess, leaving}).onFailure(sayWhenSignInEnded),
    friendsPermission: signIn.friendsPermission,
    listsFriends: leaving => signIn.listsFriends({lichess, leaving}).onFailure(sayWhenSignInEnded),
    lastPlayedWith: (friend, leaving) =>
      signIn.lastPlayedWith({lichess, friend, leaving}).onFailure(sayWhenSignInEnded),
    signsOut: () => signIn.signsOut(lichess),
    signsOutOfBoth: () => {
      signIn.signsOutToLeave(lichess).onComplete(() => page.location.assign(`${lichess}/logout`));
    }
  }), [from, hydrated, lichess, page, returnTo, sayWhenSignInEnded, seat, signIn]);
  return <ThePlayer.Provider value={thePlayer}>{children}</ThePlayer.Provider>;
};
