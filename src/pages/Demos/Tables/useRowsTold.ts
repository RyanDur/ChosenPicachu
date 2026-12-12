import {marketSlice} from '../Market';
import {useMarketRead} from '../Market/Trading';
import {frameHeard} from './Frame';
import {RowsTold, rowsTold} from './rows-told';
import {useStoodFrame} from './useStoodFrame';

const framesFirstRows = rowsTold.of(marketSlice.initial);

export const useRowsTold = (): RowsTold => {
  const told = useMarketRead(rowsTold.of);
  return useStoodFrame().map(heard => frameHeard.rowsIn(heard).orElse(framesFirstRows)).orElse(told);
};
