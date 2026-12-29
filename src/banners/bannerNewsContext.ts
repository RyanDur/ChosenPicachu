import {createContext} from 'react';
import {bannerNews, BannerNews} from './bannerNews';

export const BannerNewsContext = createContext<BannerNews>(bannerNews.initial);
