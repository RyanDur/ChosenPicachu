import {createContext, Dispatch} from 'react';
import {BannerChange} from './bannerChange';

export const BannerDispatchContext = createContext<Dispatch<BannerChange>>(() => undefined);
