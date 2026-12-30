import {createContext} from 'react';
import {TradesHeld, tradesHeld} from '../../../../tradesHeld';

export const TradesHeldContext = createContext<TradesHeld>(tradesHeld.noneYet);
