import {useContext} from 'react';
import {TradesHeld} from './tradesHeld';
import {TheTradesHeld} from './theTradesHeld';

export const useTradesHeld = (): TradesHeld => useContext(TheTradesHeld);
