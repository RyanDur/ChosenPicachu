import {FC, PropsWithChildren} from 'react';
import {bannerChange, useBannerDispatch} from '@banners';
import {Trading} from '@components/market/Trading';
import {useEnvironment} from '@environment';
import {usePagePaints} from '@page';

export const LiveMarket: FC<PropsWithChildren> = ({children}) => {
  const feed = useEnvironment();
  const paints = usePagePaints();
  const dispatchBanner = useBannerDispatch();
  const onTrouble = (sentence: string): void => dispatchBanner(bannerChange.raised(sentence));

  return <Trading needs={{feed, paints, onTrouble}}>{children}</Trading>;
};
