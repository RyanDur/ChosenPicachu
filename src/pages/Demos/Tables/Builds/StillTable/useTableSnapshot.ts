import {useContext} from 'react';
import {Snapshot, TableSnapshot} from './table-snapshot';

export const useTableSnapshot = (): Snapshot => useContext(TableSnapshot);
