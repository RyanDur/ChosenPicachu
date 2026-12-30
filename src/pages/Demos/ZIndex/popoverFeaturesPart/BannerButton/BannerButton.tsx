import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {fibs} from '@components/fibs';
import {bannerChange, useBannerDispatch} from '@banners';
import {DemoButton} from '@pages/Demos/DemoButton';
import './BannerButton.css';

const nextNews = fibs.shared.decked(fibs.news);

export const BannerButton: FC = () => {
  const hydrated = useHydration();
  const dispatchBanner = useBannerDispatch();
  return <DemoButton type="button" className="raise-a-banner button primary reachable"
    disabled={not(hydrated)} onClick={() => dispatchBanner(bannerChange.raised(nextNews()))}>
    Raise a banner
  </DemoButton>;
};
