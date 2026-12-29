import {useContext} from 'react';
import {News} from './bannerNews';
import {BannerNewsContext} from './bannerNewsContext';

export const useBanners = (): News => useContext(BannerNewsContext);
