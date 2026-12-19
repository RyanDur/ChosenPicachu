import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {Game, game} from '../model';
import {TheGame} from './theGame';

export const ChessGameContext: FC<PropsWithChildren<{opened: Game}>> = ({opened, children}) => {
  const [played, dispatch] = useReducer(game.reduce, opened);
  return <TheGame.Provider value={useMemo(() => ({played, reading: game.read(played), dispatch}), [played])}>
    {children}
  </TheGame.Provider>;
};
