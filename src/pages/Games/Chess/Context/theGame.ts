import {createContext, Dispatch} from 'react';
import {game, Game, GameAction, Reading, ScoreSheet, scoreSheet} from '../model';
import {GoTo} from './useMoveShown';

type TheGame = {
  played: Game;
  movesWhenLastPlayedHere: number;
  reading: Reading;
  sheet: ScoreSheet;
  moveShown: number;
  heard: string;
  goTo: GoTo;
  notKeptSaid: string;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  played: game.start, movesWhenLastPlayedHere: 0, reading: game.read(game.start), sheet: scoreSheet.of([]),
  moveShown: 0, heard: '', goTo: () => undefined, notKeptSaid: '', dispatch: () => undefined
});
