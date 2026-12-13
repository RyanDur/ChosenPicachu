import {createContext, Dispatch} from 'react';
import {game, Game, GameAction} from '../model';

type TheGame = {
  played: Game;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({played: game.start, dispatch: () => undefined});
