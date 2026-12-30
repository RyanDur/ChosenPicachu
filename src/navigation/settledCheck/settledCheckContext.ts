import {createContext} from 'react';
import {SettledCheck} from './settledIn';

export const SettledCheckContext = createContext<SettledCheck>(() => true);
