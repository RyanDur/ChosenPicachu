import {useContext} from 'react';
import {HydrationContext} from './hydrationContext';

export const useHydration = (): boolean => useContext(HydrationContext);
