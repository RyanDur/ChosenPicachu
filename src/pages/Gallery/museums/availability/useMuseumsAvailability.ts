import {useContext} from 'react';
import {MuseumsAvailability} from './availability';
import {MuseumsAvailabilityContext} from './museumsAvailabilityContext';

export const useMuseumsAvailability = (): MuseumsAvailability => useContext(MuseumsAvailabilityContext);
