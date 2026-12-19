import {createContext, Dispatch} from 'react';
import {game, Game, GameAction, Reading} from '../model';

type TheGame = {
  played: Game;
  reading: Reading;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  played: game.start, reading: game.read(game.start), dispatch: () => undefined
});
