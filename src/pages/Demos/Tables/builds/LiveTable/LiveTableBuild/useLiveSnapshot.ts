import {HistoryStatus, marketReads} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {marketSnapshot, TableSnapshot} from '../../StillTable';

const pastShown: Readonly<Record<HistoryStatus, Pick<TableSnapshot, 'busy' | 'refused'>>> = {
  unasked: {busy: false, refused: false},
  waiting: {busy: true, refused: false},
  arrived: {busy: false, refused: false},
  refused: {busy: false, refused: true}
};

export const useLiveSnapshot = (): TableSnapshot => {
  const rows = useMarketRead(marketReads.lookbackRows);
  const {busy, refused} = pastShown[useMarketRead(marketReads.historyStatus)];
  return {rows: busy ? marketSnapshot.waitingRows : rows, busy, refused};
};
