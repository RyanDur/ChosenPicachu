import {FC, PropsWithChildren, ReactNode, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {useHref, useLocation, useNavigate} from 'react-router';
import {maybe, not} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {useHydrated} from '@components';
import {unions} from '@components/unions';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {usePage} from '@page';
import {playerSignIn, WhySignedOut} from './playerSignIn';
import {signInNotKept} from './signInNotKept';
import {ThePlayer} from './thePlayer';

const said: Record<WhySignedOut, string> = {
  declined: 'You said no on Lichess, so you are still signed out.',
  silent: 'Lichess did not answer, so you are still signed out. Try again in a minute.',
  busy: 'Lichess is busy, so you are still signed out. Try again in a minute.',
  refused: 'Lichess could not sign you in. Try again.',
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

  const sayWhySignedOut = (why: WhySignedOut): void => {
    const say = (): void => dispatchBanner(bannerChange.raised(said[why]));
    unions.someCaseOf(signIn.now(), 'type', {signedOut: (): void => say(), justSignedOut: (): void => say()});
  };

  const comeBack = useEffectEvent(() => {
    signIn.comesBack(search, {lichess, returnTo}).map(back => {
      void navigate(maybe(back.from).orElse(Paths.games), {replace: true});
      back.signedIn.onFailure(sayWhySignedOut);
    });
  });

  useEffect(() => comeBack(), [search]);

  const thePlayer = useMemo((): ThePlayer => ({
    signedInAs: () => unions.someCaseOf(signIn.now(), 'type', {signedIn: ({who}): string => who.name}),
    justSignedOutAs: () => unions.someCaseOf(signIn.now(), 'type', {justSignedOut: ({name}): string => name}),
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
    signsOut: () => signIn.signsOut(lichess),
    signsOutOfBoth: () => {
      signIn.signsOutToLeave(lichess).onComplete(() => page.location.assign(`${lichess}/logout`));
    }
  }), [from, hydrated, lichess, page, returnTo, seat, signIn]);
  return <ThePlayer.Provider value={thePlayer}>{children}</ThePlayer.Provider>;
};
