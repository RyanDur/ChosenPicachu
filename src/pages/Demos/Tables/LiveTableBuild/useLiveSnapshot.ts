import {marketReads} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {marketSnapshot, Snapshot} from '../builds/StillTable';

export const useLiveSnapshot = (): Snapshot => {
  const rows = useMarketRead(marketReads.lookbackRows);
  const historyStatus = useMarketRead(marketReads.historyStatus);
  return historyStatus === 'waiting'
    ? {rows: marketSnapshot.waitingRows, busy: true, refused: false}
    : {rows, busy: false, refused: historyStatus === 'refused'};
};
