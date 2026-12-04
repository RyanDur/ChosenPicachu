import {useContext} from 'react';
import {FramedTableTold} from './framed-table-told';

export const useFramedTableTold = (): FramedTableTold => useContext(FramedTableTold);
