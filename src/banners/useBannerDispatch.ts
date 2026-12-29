import {Dispatch, useContext} from 'react';
import {BannerChange} from './bannerChange';
import {BannerDispatchContext} from './bannerDispatchContext';

export const useBannerDispatch = (): Dispatch<BannerChange> => useContext(BannerDispatchContext);
