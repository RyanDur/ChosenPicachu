import {createContext} from 'react';
import {TradesFacts, tradesFacts} from '../../../../tradesFacts';

export const TradesFactsContext = createContext<TradesFacts>(tradesFacts.noneYet);
