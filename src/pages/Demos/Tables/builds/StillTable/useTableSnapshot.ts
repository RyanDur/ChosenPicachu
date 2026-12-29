import {useContext} from 'react';
import {Snapshot, TableSnapshot} from './tableSnapshot';

export const useTableSnapshot = (): Snapshot => useContext(TableSnapshot);
