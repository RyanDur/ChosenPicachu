import {useTableRead} from '@components/DragSortableTable';
import {useControls} from '../Controls';
import {marketReads, marketSlice} from '../Market';
import {useMarketRead} from '../Market/Trading';
import {frameHeard, useFramedTableTold} from './Frame';
import {TableTold, tableTold} from './table-told';

const framesFirstOrder = marketReads.columns(marketSlice.initial).map(({name}) => name);

export const useTableTold = (): TableTold => {
  const {world} = useControls();
  const arrangement = useMarketRead(marketReads.columns).map(({name}) => name);
  const {heard} = useFramedTableTold();
  const state = useTableRead(view => view.state);
  return world === 'vanilla' && frameHeard.hasStood(heard)
    ? frameHeard.toldIn(heard).orElse({arrangement: framesFirstOrder})
    : tableTold.of(arrangement, state);
};
