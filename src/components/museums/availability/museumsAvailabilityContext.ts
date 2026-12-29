import {createContext} from 'react';
import {availability, MuseumsAvailability} from './availability';

export const MuseumsAvailabilityContext = createContext<MuseumsAvailability>(availability.initial);
