import {createContext, Dispatch} from 'react';
import {game, Game, GameAction, Reading} from '../model';

type TheGame = {
  played: Game;
  movesWhenLastPlayedHere: number;
  reading: Reading;
  notKeptSaid: string;
  heard: string;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  played: game.start, movesWhenLastPlayedHere: 0, reading: game.read(game.start),
  notKeptSaid: '', heard: '', dispatch: () => undefined
});
