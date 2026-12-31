import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {has, not} from '@ryandur/sand';
import {useChosenBanner} from '../../useChosenBanner';
import {edgeBannerChange} from './edgeBannerChange';
import {edgeBanners} from './edgeBanners';
import {RaisedBannersContext} from './raisedBannersContext';

export const RaisedBannersProvider: FC<PropsWithChildren> = ({children}) => {
  const [raised, dispatch] = useReducer(edgeBanners.reduce, edgeBanners.initial);
  const {goes} = useChosenBanner();
  if (not(has(goes)) && has(raised.banners)) dispatch(edgeBannerChange.emptied());
  const heldBanners = useMemo(() => ({raised, dispatch}), [raised]);
  return <RaisedBannersContext.Provider value={heldBanners}>{children}</RaisedBannersContext.Provider>;
};
