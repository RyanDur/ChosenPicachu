import {FC, PropsWithChildren, useContext} from 'react';
import {game} from '../model';
import {useKeptGames} from '../kept';
import {openedGame} from '../openedGame';
import {TheGame} from './theGame';

export const StillGame: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const played = openedGame.from(useKeptGames().gameOn(id));
  return <TheGame.Provider value={{...useContext(TheGame), id, played, reading: game.read(played)}}>
    {children}
  </TheGame.Provider>;
};
