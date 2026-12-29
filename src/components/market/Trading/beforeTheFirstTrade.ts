import {marketSlice} from '../marketSlice';
import type {Market} from './marketContext';

export const beforeTheFirstTrade: Market = {state: marketSlice.initial, dispatch: () => undefined};
