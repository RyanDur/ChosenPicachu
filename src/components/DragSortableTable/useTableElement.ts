import {RefObject, useContext} from 'react';
import {tableContexts} from './tableContexts';

export const useTableElement = (): RefObject<HTMLTableElement | null> => useContext(tableContexts.State).table;
