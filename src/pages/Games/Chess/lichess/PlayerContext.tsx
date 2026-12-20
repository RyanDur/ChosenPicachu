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
import {failedTrip} from './failedTrip';
import {playerSignIn} from './playerSignIn';
import {ThePlayer} from './thePlayer';

const signInEnded = 'Your Lichess sign-in has ended. Sign in again.';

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

  const say = useCallback((sentence: string): void => dispatchBanner(bannerChange.raised(sentence)), [dispatchBanner]);

  const sayWhenSignInEnded = useCallback((why: string): void => {
    if (why === 'signInEnded') unions.someCaseOf(signIn.now(), 'type', {
      signedOut: (): void => say(signInEnded), justSignedOut: (): void => say(signInEnded)
    });
  }, [say, signIn]);

  const comeBack = useEffectEvent(() => {
    signIn.comesBack(search, {lichess, returnTo}).map(back => {
      void navigate(maybe(back.from).orElse(Paths.games), {replace: true});
      back.signedIn.onFailure(failed => {
        failedTrip.said({...failed, seat: signIn.now()}).map(say);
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
    agreesToADraw: id => signIn.agreesToADraw({id, lichess}).onFailure(sayWhenSignInEnded),
    declinesADraw: id => signIn.declinesADraw({id, lichess}).onFailure(sayWhenSignInEnded),
    followsGame: (followed, tell) => signIn.followsGame({...followed, lichess}, news => {
      sayWhenSignInEnded(news.type);
      tell(news);
    }),
    readsChatWhileWaiting: (asked, tell) => signIn.readsChatWhileWaiting({...asked, lichess}, tell),
    challengesAFriend: (asked, tell) => signIn.challengesAFriend({...asked, lichess}, news => {
      if (news.type === 'notSent') sayWhenSignInEnded(news.why);
      tell(news);
    }),
    listsGames: leaving => signIn.listsGames({lichess, leaving}).onFailure(sayWhenSignInEnded),
    friendsPermission: signIn.friendsPermission,
    listsFriends: leaving => signIn.listsFriends({lichess, leaving}).onFailure(sayWhenSignInEnded),
    lastPlayedWith: (friend, leaving) =>
      signIn.lastPlayedWith({lichess, friend, leaving}).onFailure(sayWhenSignInEnded),
    seesFriends: (names, leaving) => signIn.seesFriends({lichess, names, leaving}),
    signsOut: () => signIn.signsOut(lichess),
    signsOutOfBoth: () => {
      signIn.signsOutToLeave(lichess).onComplete(() => page.location.assign(`${lichess}/logout`));
    }
  }), [from, hydrated, lichess, page, returnTo, sayWhenSignInEnded, seat, signIn]);
  return <ThePlayer.Provider value={thePlayer}>{children}</ThePlayer.Provider>;
};
