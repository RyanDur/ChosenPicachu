import {createContext} from 'react';
import {Measures} from '../../../Market';
import {marketSnapshot} from './snapshot';

export type Snapshot = {
  rows: readonly Measures[];
  busy: boolean;
  refused: boolean;
};

export const TableSnapshot = createContext<Snapshot>({rows: marketSnapshot.waitingRows, busy: true, refused: false});
