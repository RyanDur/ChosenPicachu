import {marketSlice} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {frameHeard} from '../../frame';
import {RowsTold, rowsTold} from '../../rowsTold';
import {useStoodFrame} from './useStoodFrame';

const framesFirstRows = rowsTold.of(marketSlice.initial);

export const useRowsTold = (): RowsTold => {
  const told = useMarketRead(rowsTold.of);
  return useStoodFrame().map(heard => frameHeard.rowsIn(heard).orElse(framesFirstRows)).orElse(told);
};
