import {createContext} from 'react';
import {WhereTheLogIs} from './Context';

export const TheLogsPlace = createContext<WhereTheLogIs>({atItsEnd: true});
