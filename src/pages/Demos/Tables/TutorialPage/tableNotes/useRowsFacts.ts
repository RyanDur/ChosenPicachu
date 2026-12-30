import {marketSlice} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {frameState} from '../../frame';
import {RowsFacts, rowsFacts} from '../../tableFacts';
import {useStoodFrame} from './useStoodFrame';

const framesFirstRows = rowsFacts.of(marketSlice.initial);

export const useRowsFacts = (): RowsFacts => {
  const facts = useMarketRead(rowsFacts.of);
  return useStoodFrame().map(state => frameState.rowsFactsIn(state).orElse(framesFirstRows)).orElse(facts);
};
