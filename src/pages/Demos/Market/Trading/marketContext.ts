import {Dispatch, createContext} from 'react';
import {MarketAction} from '../marketActions';
import {MarketState} from '../marketSlice';
import {beforeTheFirstTrade} from './beforeTheFirstTrade';

export type Market = {
  state: MarketState;
  dispatch: Dispatch<MarketAction>;
};

export const MarketContext = createContext<Market>(beforeTheFirstTrade);
