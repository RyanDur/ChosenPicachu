import {useContext} from 'react';
import {TableSnapshot, TableSnapshotContext} from './tableSnapshotContext';

export const useTableSnapshot = (): TableSnapshot => useContext(TableSnapshotContext);
