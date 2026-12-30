import {createContext} from 'react';
import {game, gameReading, Reading} from '@components/chess/game';

export const GameReadingContext = createContext<Reading>(gameReading.of(game.start));
