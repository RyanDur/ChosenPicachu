import {createContext} from 'react';
import {Paths} from '@navigation';

export const SavedTabAddress = createContext<(tab: string) => string>(() => Paths.home);
