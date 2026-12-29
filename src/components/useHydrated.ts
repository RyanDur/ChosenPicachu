import {useContext} from 'react';
import {HydrationContext} from './hydrationContext';

export const useHydrated = (): boolean => useContext(HydrationContext);
