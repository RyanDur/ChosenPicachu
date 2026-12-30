import {useContext} from 'react';
import {TradesHeld} from '../../../../tradesHeld';
import {TradesHeldContext} from './tradesHeldContext';

export const useTradesHeld = (): TradesHeld => useContext(TradesHeldContext);
