import {useContext} from 'react';
import {SettledAt} from './SettledAt';
import {Settled} from './settledIn';

export const useSettledAt = (): Settled => useContext(SettledAt);
