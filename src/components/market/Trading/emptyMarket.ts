import {marketSlice} from '../marketSlice';
import type {Market} from './marketContext';

export const emptyMarket: Market = {state: marketSlice.initial, dispatch: () => undefined};
