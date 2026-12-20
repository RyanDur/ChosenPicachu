import {createContext} from 'react';
import {OnlineGames, onlineGames} from './onlineGames';

export const TheOnlineGames = createContext<OnlineGames>(onlineGames.asking(''));
