import {useContext} from 'react';
import {useTableRead} from '@components/DragSortableTable';
import {useControls} from '../Controls';
import {marketReads} from '../Market';
import {useMarketRead} from '../Market/Trading';
import {FramedTableTold} from './Frame';
import {TableTold, tableTold} from './table-told';

export const useTableTold = (): TableTold => {
  const {world} = useControls();
  const framed = useContext(FramedTableTold).told;
  const arrangement = useMarketRead(marketReads.columns).map(({name}) => name);
  const state = useTableRead(view => view.state);
  return world === 'vanilla' ? framed : tableTold.of(arrangement, state);
};
