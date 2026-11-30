import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {decked, news} from '@components/fibs';
import {bannerChange, useBannerDispatch} from '@banners';
import {DemoButton} from '@pages/Demos/DemoButton';
import './RaiseABanner.css';

const nextNews = decked(news);

export const RaiseABanner: FC = () => {
  const hydrated = useHydrated();
  const dispatchBanner = useBannerDispatch();
  return <DemoButton type="button" className="raise-a-banner button primary reachable"
    disabled={not(hydrated)} onClick={() => dispatchBanner(bannerChange.raised(nextNews()))}>
    Raise a banner
  </DemoButton>;
};
