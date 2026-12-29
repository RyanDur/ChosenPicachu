import {createContext} from 'react';
import {OnlineGames, onlineGames} from './onlineGames';

export const OnlineGamesContext = createContext<OnlineGames>(onlineGames.nobody);
