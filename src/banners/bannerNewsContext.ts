import {createContext} from 'react';
import {bannerNews, News} from './bannerNews';

export const BannerNewsContext = createContext<News>(bannerNews.initial);
