import {createContext} from 'react';
import {TableColumn} from '@components/DragSortableTable/model';
import {Measured, Measures} from '../../../Market';

type Contents = {
  readonly columns: readonly TableColumn<Measured>[];
  readonly rows: readonly Measures[];
};

export const TheEagerTableContents = createContext<Contents>({columns: [], rows: []});
