import {FC, PropsWithChildren} from 'react';
import {bannerChange, useBannerDispatch} from '@banners';
import {Trading} from '@components/market/Trading';
import {useEnvironment} from '@environment';
import {usePagePaints} from '@page/pagePaints';
import {usePageTime} from '@page/pageTime';

export const LiveMarket: FC<PropsWithChildren> = ({children}) => {
  const environment = useEnvironment();
  const paints = usePagePaints();
  const {now} = usePageTime();
  const dispatchBanner = useBannerDispatch();
  const onTrouble = (sentence: string): void => dispatchBanner(bannerChange.raised(sentence));

  return <Trading needs={{feed: environment, paints, now, onTrouble}}>{children}</Trading>;
};
