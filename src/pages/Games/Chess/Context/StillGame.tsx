import {FC, PropsWithChildren, useContext} from 'react';
import {game} from '../model';
import {useKeptGames} from '../kept';
import {openedGame} from '../openedGame';
import {TheGame} from './theGame';

export const StillGame: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const kept = useKeptGames().gameOn(id);
  const played = openedGame.from(kept);
  const kind = openedGame.kindOf(kept);
  return <TheGame.Provider value={{...useContext(TheGame), id, kind, played, reading: game.read(played)}}>
    {children}
  </TheGame.Provider>;
};
