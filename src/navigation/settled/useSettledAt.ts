import {useContext} from 'react';
import {SettledAt} from './settledAt';
import {Settled} from './settledIn';

export const useSettledAt = (): Settled => useContext(SettledAt);
