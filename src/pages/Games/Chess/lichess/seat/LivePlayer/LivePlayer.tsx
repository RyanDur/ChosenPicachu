import {FC, PropsWithChildren} from 'react';
import {useHref, useLocation, useNavigate} from 'react-router';
import {maybe} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {storageNews, usePage} from '@page/pageWindow';
import {failedTrip} from './failedTrip';
import {PlayerProvider} from '../../PlayerProvider';

export const LivePlayer: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {lichessDomain} = useEnvironment();
  const returnTo = `${page.origin}${useHref(Paths.games)}`;
  const {pathname, search, hash} = useLocation();
  const navigate = useNavigate();
  const dispatchBanner = useBannerDispatch();
  const say = (sentence: string): void => dispatchBanner(bannerChange.raised(sentence));

  return <PlayerProvider needs={{
    browser: page,
    hearsOfStorage: tell => storageNews.heardOn(page, tell),
    lichess: lichessDomain,
    returnTo,
    from: `${pathname}${search}${hash}`,
    search,
    goesBackTo: from => void navigate(maybe(from).orElse(Paths.games), {replace: true}),
    onTripFailed: failed => failedTrip.said(failed).map(say),
    onSignInEnded: () => say('Your Lichess sign-in has ended. Sign in again.')
  }}>{children}</PlayerProvider>;
};
