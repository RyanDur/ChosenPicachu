import {FC, PropsWithChildren} from 'react';
import {onlineGames} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

const nobodys = onlineGames.asking('');

export const WithoutOnlineGames: FC<PropsWithChildren> = ({children}) =>
  <TheOnlineGames.Provider value={nobodys}>{children}</TheOnlineGames.Provider>;
