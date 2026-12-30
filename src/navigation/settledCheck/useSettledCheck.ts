import {useContext} from 'react';
import {SettledCheckContext} from './settledCheckContext';
import {SettledCheck} from './settledIn';

export const useSettledCheck = (): SettledCheck => useContext(SettledCheckContext);
