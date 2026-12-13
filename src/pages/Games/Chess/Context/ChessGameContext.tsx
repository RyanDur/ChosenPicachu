import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {game} from '../model';
import {TheGame} from './theGame';

export const ChessGameContext: FC<PropsWithChildren> = ({children}) => {
  const [played, dispatch] = useReducer(game.reduce, game.start);
  return <TheGame.Provider value={useMemo(() => ({played, dispatch}), [played])}>
    {children}
  </TheGame.Provider>;
};
