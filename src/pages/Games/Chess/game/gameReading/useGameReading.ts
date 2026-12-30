import {useContext} from 'react';
import {GameReadingContext} from './gameReadingContext';

export const useGameReading = () => useContext(GameReadingContext);
