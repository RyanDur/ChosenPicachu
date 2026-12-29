import {useContext} from 'react';
import {Arrival} from './arrival';
import {ArrivalContext} from './arrivalContext';

export const useArrival = (): Arrival => useContext(ArrivalContext);
