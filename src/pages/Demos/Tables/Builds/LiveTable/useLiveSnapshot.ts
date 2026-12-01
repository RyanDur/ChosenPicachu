import {marketReads} from '../../../Market';
import {useMarketRead} from '../../../Market/Trading';
import {marketSnapshot, Snapshot} from '../StillTable';

export const useLiveSnapshot = (): Snapshot => {
  const rows = useMarketRead(marketReads.rows);
  const history = useMarketRead(marketReads.historyStatus);
  return history === 'waiting'
    ? {rows: marketSnapshot.waitingRows, busy: true, refused: false}
    : {rows, busy: false, refused: history === 'refused'};
};
