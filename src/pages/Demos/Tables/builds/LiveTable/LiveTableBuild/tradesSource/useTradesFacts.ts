import {useContext} from 'react';
import {TradesFacts} from '../../../../tradesFacts';
import {TradesFactsContext} from './tradesFactsContext';

export const useTradesFacts = (): TradesFacts => useContext(TradesFactsContext);
