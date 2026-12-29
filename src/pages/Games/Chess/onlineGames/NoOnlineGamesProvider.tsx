import {FC, PropsWithChildren} from 'react';
import {onlineGames} from './onlineGames';
import {OnlineGamesContext} from './onlineGamesContext';

export const NoOnlineGamesProvider: FC<PropsWithChildren> = ({children}) =>
  <OnlineGamesContext.Provider value={onlineGames.nobody}>{children}</OnlineGamesContext.Provider>;
