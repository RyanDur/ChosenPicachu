import {FC, PropsWithChildren, ReactNode, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {useHref, useLocation, useNavigate} from 'react-router';
import {maybe} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {useHydrated} from '@components';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {usePage} from '@page';
import {playerSignIn, WhySignedOut} from './playerSignIn';
import {ThePlayer} from './thePlayer';

const said: Record<WhySignedOut, string> = {
  declined: 'You said no on Lichess, so you are still signed out.',
  silent: 'Lichess did not answer, so you are still signed out. Try again in a minute.',
  busy: 'Lichess is busy, so you are still signed out. Try again in a minute.',
  refused: 'Lichess could not sign you in. Try again.'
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
  const {signedIn, signingIn, justSignedOut} = useSyncExternalStore(signIn.subscribe, signIn.now, signIn.now);

  const sayWhySignedOut = (why: WhySignedOut): void => signIn.now().signedIn.either(
    () => undefined,
    () => dispatchBanner(bannerChange.raised(said[why]))
  );

  const comeBack = useEffectEvent(() => {
    signIn.comesBack(search, {lichess, returnTo}).map(back => {
      void navigate(maybe(back.from).orElse(Paths.games), {replace: true});
      back.signedIn.onFailure(sayWhySignedOut);
    });
  });

  useEffect(() => comeBack(), [search]);

  const thePlayer = useMemo((): ThePlayer => ({
    whenSignedIn: show => hydrated ? signedIn.map(show).orElse(null) : null,
    whenSignedOut: show => hydrated ? signedIn.map((): ReactNode => null).orElse(show()) : show(),
    signingIn,
    justSignedOut,
    leavesForLichess: keep => signIn.leaves({lichess, returnTo, from, keep})
      .map(address => page.location.assign(address)),
    signsOut: () => signIn.signsOut(lichess),
    signsOutOfBoth: () => {
      signIn.signsOutToLeave(lichess).onComplete(() => page.location.assign(`${lichess}/logout`));
    }
  }), [from, hydrated, justSignedOut, lichess, page, returnTo, signIn, signedIn, signingIn]);
  return <ThePlayer.Provider value={thePlayer}>{children}</ThePlayer.Provider>;
};
