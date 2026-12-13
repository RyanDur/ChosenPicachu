import {createContext} from 'react';
import {TradesHeld, tradesHeld} from './tradesHeld';

export const TheTradesHeld = createContext<TradesHeld>(tradesHeld.noneYet);
