import {createContext, Dispatch} from 'react';
import {game, Game, GameAction, Reading, ScoreSheet, scoreSheet} from '../model';
import {GoTo} from './useMoveShown';

type TheGame = {
  id: string;
  played: Game;
  movesWhenLastPlayedHere: number;
  reading: Reading;
  sheet: ScoreSheet;
  moveShown: number;
  heard: string;
  notKeptHeard: string;
  goTo: GoTo;
  slideTo: GoTo;
  notKeptSaid: string;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  id: '', played: game.start, movesWhenLastPlayedHere: 0, reading: game.read(game.start),
  sheet: scoreSheet.of([]), moveShown: 0, heard: '', notKeptHeard: '', goTo: () => undefined, slideTo: () => undefined,
  notKeptSaid: '', dispatch: () => undefined
});
