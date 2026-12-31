import {useDecodedSearchParams} from '@navigation/searchParams';
import {bannerSettings, BannerSettings} from './bannerSettings';

export const useChosenBanner = (): BannerSettings => {
  const {
    'demos-banner-from': from, 'demos-banner-lands': lands, 'demos-banner-goes': goes, 'demos-banner-room': room
  } = useDecodedSearchParams(bannerSettings.decoders);
  return {from, lands, goes, room};
};
