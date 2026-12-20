import {FC, PropsWithChildren, useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {game} from '../model';
import {useKeptGames} from '../kept';
import {openedGame} from '../openedGame';
import {TheGame} from './theGame';

export const StillGame: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const kept = useKeptGames().gameOn(id);
  const kind = openedGame.kindOf(kept);
  const played = openedGame.from(kind, kept);
  const timeLeft = kept.mBind(found => maybe(found.timeLeft)).orElse(undefined);
  return <TheGame.Provider value={{...useContext(TheGame), id, kind, played, timeLeft, reading: game.read(played)}}>
    {children}
  </TheGame.Provider>;
};
