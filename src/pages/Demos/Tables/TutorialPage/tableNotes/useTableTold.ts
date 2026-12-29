import {useTableRead} from '@components/DragSortableTable/arranging';
import {marketReads, marketSlice} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {frameHeard} from '../../frame';
import {TableTold, toldByTheTable} from '../../toldByTheTable';
import {useStoodFrame} from './useStoodFrame';

const framesFirstOrder = marketReads.columns(marketSlice.initial).map(({name}) => name);

export const useTableTold = (): TableTold => {
  const arrangement = useMarketRead(marketReads.columns).map(({name}) => name);
  const state = useTableRead(view => view.state);
  return useStoodFrame().map(heard => frameHeard.toldIn(heard).orElse({arrangement: framesFirstOrder}))
    .orElse(toldByTheTable.of(arrangement, state));
};
