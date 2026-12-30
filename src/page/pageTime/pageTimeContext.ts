import {createContext} from 'react';
import {PageTime} from './pageTime';
import {stillTime} from './stillTime';

export const PageTimeContext = createContext<PageTime>(stillTime);
