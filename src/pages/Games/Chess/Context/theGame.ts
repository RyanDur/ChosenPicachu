import {createContext, Dispatch} from 'react';
import {game, Game, GameAction, Reading, ScoreSheet, scoreSheet, Side} from '../model';
import {GameKind} from '../kept';
import {GoTo} from './useMoveShown';

type TheGame = {
  id: string;
  kind: GameKind;
  played: Game;
  movesWhenLastPlayedHere: number;
  reading: Reading;
  sideAtTheBottom?: Side;
  sheet: ScoreSheet;
  moveShown: number;
  heard: string;
  goTo: GoTo;
  slideTo: GoTo;
  playing: boolean;
  playOrStop: () => void;
  notKeptSaid: string;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  id: '', kind: {type: 'local'}, played: game.start, movesWhenLastPlayedHere: 0, reading: game.read(game.start),
  sheet: scoreSheet.of([]), moveShown: 0, heard: '', goTo: () => undefined, slideTo: () => undefined,
  playing: false, playOrStop: () => undefined, notKeptSaid: '', dispatch: () => undefined
});
