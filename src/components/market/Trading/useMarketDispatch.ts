import {Dispatch, useContext} from 'react';
import {MarketContext} from './marketContext';
import {MarketAction} from '../marketActions';

export const useMarketDispatch = (): Dispatch<MarketAction> => useContext(MarketContext).dispatch;
