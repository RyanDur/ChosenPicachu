import {useContext} from 'react';
import {BannerNews} from '../bannerNews';
import {BannerNewsContext} from '../bannerNewsContext';

export const useBannerNews = (): BannerNews => useContext(BannerNewsContext);
