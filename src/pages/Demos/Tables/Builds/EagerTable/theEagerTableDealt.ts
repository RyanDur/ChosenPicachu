import {createContext} from 'react';
import {TableColumn} from '@components/DragSortableTable/model';
import {Measured, Measures} from '../../../Market';

export type Dealt = {
  readonly columns: readonly TableColumn<Measured>[];
  readonly rows: readonly Measures[];
};

export const TheEagerTableDealt = createContext<Dealt>({columns: [], rows: []});
