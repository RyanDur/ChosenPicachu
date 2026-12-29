import {FC, PropsWithChildren} from 'react';
import {bannerChange, useBannerDispatch} from '@banners';
import {failedTrip} from './failedTrip';
import {PlayerProvider} from '../../PlayerProvider';

export const LivePlayer: FC<PropsWithChildren> = ({children}) => {
  const dispatchBanner = useBannerDispatch();
  const say = (sentence: string): void => dispatchBanner(bannerChange.raised(sentence));

  return <PlayerProvider needs={{
    onTripFailed: failed => failedTrip.said(failed).map(say),
    onSignInEnded: () => say('Your Lichess sign-in has ended. Sign in again.')
  }}>{children}</PlayerProvider>;
};
