import {createContext} from 'react';
import {Settled} from './settledIn';

export const SettledAt = createContext<Settled>(() => true);
