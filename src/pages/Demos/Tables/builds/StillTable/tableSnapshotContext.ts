import {createContext} from 'react';
import {Measures} from '@components/market';
import {marketSnapshot} from './snapshot';

export type TableSnapshot = {
  rows: readonly Measures[];
  busy: boolean;
  refused: boolean;
};

export const TableSnapshotContext = createContext<TableSnapshot>(
  {rows: marketSnapshot.waitingRows, busy: true, refused: false}
);
