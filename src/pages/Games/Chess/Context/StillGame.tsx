import {FC, PropsWithChildren, useContext} from 'react';
import {game} from '../model';
import {useKeptGames} from '../kept';
import {openedGame} from '../openedGame';
import {TheGame} from './theGame';

export const StillGame: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const kept = useKeptGames().gameOn(id);
  const kind = openedGame.kindOf(kept);
  const played = openedGame.from(kind, kept);
  return <TheGame.Provider value={{...useContext(TheGame), id, kind, played, reading: game.read(played)}}>
    {children}
  </TheGame.Provider>;
};
