import {ActionDispatch, createContext} from 'react';
import {EdgeBannerChange} from './edgeBannerChange';
import {edgeBanners, RaisedBanners} from './edgeBanners';

type HeldBanners = {
  readonly raised: RaisedBanners;
  readonly dispatch: ActionDispatch<[EdgeBannerChange]>;
};

export const RaisedBannersContext = createContext<HeldBanners>({
  raised: edgeBanners.initial, dispatch: () => undefined
});
