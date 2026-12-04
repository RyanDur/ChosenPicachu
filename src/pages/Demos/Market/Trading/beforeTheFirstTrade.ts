import {marketSlice} from '../marketSlice';
import type {Market} from './MarketContext';

export const beforeTheFirstTrade: Market = {state: marketSlice.initial, dispatch: () => undefined};
