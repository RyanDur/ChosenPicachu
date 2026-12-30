import {useTableRead} from '@components/DragSortableTable/sortableTable';
import {marketReads, marketSlice} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {frameFacts} from '../../frame';
import {TableFacts, tableFacts} from '../../tableFacts';
import {useVanillaFrameFacts} from './useVanillaFrameFacts';

const framesFirstOrder = marketReads.columns(marketSlice.initial).map(({name}) => name);

export const useTableFacts = (): TableFacts => {
  const arrangement = useMarketRead(marketReads.columns).map(({name}) => name);
  const state = useTableRead(view => view.state);
  return useVanillaFrameFacts().map(stood => frameFacts.tableIn(stood).orElse({arrangement: framesFirstOrder}))
    .orElse(tableFacts.of(arrangement, state));
};
