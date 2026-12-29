import {
  FC, PropsWithChildren, ReactNode, useCallback, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore
} from 'react';
import {useHref, useLocation, useNavigate} from 'react-router';
import {maybe, not} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {useHydration} from '@components';
import {unions} from '@components/unions';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {storageNews, usePage} from '@page/pageWindow';
import {failedTrip} from './failedTrip';
import {playerSignIn} from './playerSignIn';
import {LichessPlayer, PlayerContext} from './playerContext';

const signInEnded = 'Your Lichess sign-in has ended. Sign in again.';

export const PlayerProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const hydrated = useHydration();
  const {lichessDomain: lichess} = useEnvironment();
  const returnTo = `${page.origin}${useHref(Paths.games)}`;
  const {pathname, search, hash} = useLocation();
  const from = `${pathname}${search}${hash}`;
  const navigate = useNavigate();
  const dispatchBanner = useBannerDispatch();
  const [signIn] = useState(() => playerSignIn(page, tell => storageNews.heardOn(page, tell)));
  const seat = useSyncExternalStore(signIn.subscribe, signIn.now, signIn.now);

  const say = useCallback((sentence: string): void => dispatchBanner(bannerChange.raised(sentence)), [dispatchBanner]);

  useEffect(() => signIn.onSignInEnded(() => say(signInEnded)), [say, signIn]);

  const comeBack = useEffectEvent(() => {
    signIn.comesBack(search, {lichess, returnTo}).map(back => {
      void navigate(maybe(back.from).orElse(Paths.games), {replace: true});
      back.signedIn.onFailure(failed => {
        failedTrip.said({...failed, seat: signIn.now()}).map(say);
      });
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
      .map(address => page.location.assign(address)),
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
      signIn.signsOutToLeave(lichess).onComplete(() => page.location.assign(`${lichess}/logout`));
    }
  }), [from, hydrated, lichess, page, returnTo, seat, signIn]);
  return <PlayerContext.Provider value={lichessPlayer}>{children}</PlayerContext.Provider>;
};
