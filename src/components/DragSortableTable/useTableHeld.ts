import {useContext} from 'react';
import {TableState} from './model';
import {tableContexts} from './tableContexts';

export const useTableHeld = (): (() => TableState) => useContext(tableContexts.State).held;
