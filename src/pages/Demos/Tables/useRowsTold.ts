import {useControls} from '../Controls';
import {useMarketRead} from '../Market/Trading';
import {frameHeard, useFramedTableTold} from './Frame';
import {RowsTold, rowsTold} from './rows-told';

export const useRowsTold = (): RowsTold => {
  const {world} = useControls();
  const {heard} = useFramedTableTold();
  const told = useMarketRead(rowsTold.of);
  return world === 'vanilla' && frameHeard.hasStood(heard) ? frameHeard.rowsIn(heard).orElse(told) : told;
};
