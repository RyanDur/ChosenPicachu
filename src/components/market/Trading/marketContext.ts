import {Dispatch, createContext} from 'react';
import {MarketAction} from '../marketActions';
import {MarketState} from '../marketSlice';
import {emptyMarket} from './emptyMarket';

export type Market = {
  state: MarketState;
  dispatch: Dispatch<MarketAction>;
};

export const MarketContext = createContext<Market>(emptyMarket);
