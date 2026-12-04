import {createContext} from 'react';
import {TableTold, tableTold} from '../table-told';

export type FramedTableTold = {
  readonly told: TableTold;
  readonly heard: (told: TableTold) => void;
};

export const FramedTableTold = createContext<FramedTableTold>({told: tableTold.unheard, heard: () => undefined});
