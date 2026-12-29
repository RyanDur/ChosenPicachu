import {useContext} from 'react';
import {TableState} from '../model';
import {tableContexts} from './tableContexts';

export const useTableNow = (): (() => TableState) => useContext(tableContexts.State).now;
