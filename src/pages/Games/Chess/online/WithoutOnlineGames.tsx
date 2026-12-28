import {FC, PropsWithChildren} from 'react';
import {onlineGames} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

export const WithoutOnlineGames: FC<PropsWithChildren> = ({children}) =>
  <TheOnlineGames.Provider value={onlineGames.nobody}>{children}</TheOnlineGames.Provider>;
