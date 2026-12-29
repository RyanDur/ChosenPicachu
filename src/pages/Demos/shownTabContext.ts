import {createContext} from 'react';
import {Tabs} from './tabs';

export const ShownTabContext = createContext<Tabs | undefined>(undefined);
