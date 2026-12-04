import {marketStore} from '../marketStore';
import {Market} from './MarketContext';

const quiet = marketStore();

// one store shared by every page that draws the path before its first trade, so only TradePath reads it and nothing
// may ever dispatch into it
export const beforeTheFirstTrade: Market = {state: quiet.state, dispatch: quiet.dispatch};
