import {FC, PropsWithChildren, useReducer} from 'react';
import {bannerNews} from './bannerNews';
import {BannerDispatchContext} from './bannerDispatchContext';
import {BannerNewsContext} from './bannerNewsContext';

export const BannerNewsProvider: FC<PropsWithChildren> = ({children}) => {
  const [news, dispatch] = useReducer(bannerNews.reduce, bannerNews.initial);

  return <BannerDispatchContext.Provider value={dispatch}>
    <BannerNewsContext.Provider value={news}>
      {children}
    </BannerNewsContext.Provider>
  </BannerDispatchContext.Provider>;
};
