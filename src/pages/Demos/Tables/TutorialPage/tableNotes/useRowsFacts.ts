import {marketSlice} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {frameFacts} from '../../frame';
import {RowsFacts, rowsFacts} from '../../tableFacts';
import {useVanillaFrameFacts} from './useVanillaFrameFacts';

const framesFirstRows = rowsFacts.of(marketSlice.initial);

export const useRowsFacts = (): RowsFacts => {
  const facts = useMarketRead(rowsFacts.of);
  return useVanillaFrameFacts().map(state => frameFacts.rowsIn(state).orElse(framesFirstRows)).orElse(facts);
};
