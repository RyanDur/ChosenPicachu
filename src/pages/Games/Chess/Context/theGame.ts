import {createContext, Dispatch} from 'react';
import {TimeLeft} from '../clock';
import {game, Game, GameAction, Reading, ScoreSheet, scoreSheet} from '../model';
import {GameKind} from '../kept';
import {GoTo} from './useMoveShown';

type TheGame = {
  id: string;
  kind: GameKind;
  played: Game;
  hasCaughtUp: boolean;
  timeLeft?: TimeLeft;
  movesMadeHere: number;
  reading: Reading;
  sheet: ScoreSheet;
  moveShown: number;
  heard: string;
  goTo: GoTo;
  slideTo: GoTo;
  playing: boolean;
  playOrStop: () => void;
  warned: string;
  isResigning: boolean;
  resigns: () => void;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  id: '', kind: {type: 'local'}, played: game.start, hasCaughtUp: false, movesMadeHere: 0,
  reading: game.read(game.start), sheet: scoreSheet.of([]), moveShown: 0, heard: '',
  goTo: () => undefined, slideTo: () => undefined, playing: false, playOrStop: () => undefined,
  warned: '', isResigning: false, resigns: () => undefined, dispatch: () => undefined
});
