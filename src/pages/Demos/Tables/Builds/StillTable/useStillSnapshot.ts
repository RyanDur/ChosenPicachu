import {useContext} from 'react';
import {Snapshot, StillSnapshot} from './still-snapshot';

export const useStillSnapshot = (): Snapshot => useContext(StillSnapshot);
