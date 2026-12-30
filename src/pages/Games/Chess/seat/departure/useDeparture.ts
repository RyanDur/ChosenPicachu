import {useContext} from 'react';
import {DepartureContext} from './departureContext';

export const useDeparture = () => useContext(DepartureContext);
