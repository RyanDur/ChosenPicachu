import {createContext, Dispatch} from 'react';
import {TimeLeft} from '@components/chess/clock';
import {ScoreSheet, scoreSheet} from '@components/chess/scoreSheet';
import {game, gameReading, Game, GameAction, Reading} from '@components/chess/game';
import {GameKind} from '../gameKind';
import {MoveJump} from './shownMove';

type Draw = {
  readonly isOffered: boolean;
  readonly mayOffer: boolean;
  readonly said: string;
  readonly offers: () => void;
  readonly accepts: () => void;
  readonly declines: () => void;
};

type HeldChessGame = {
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
  goTo: MoveJump;
  slideTo: MoveJump;
  playing: boolean;
  playOrStop: () => void;
  pieceSlid: () => void;
  warned: string;
  isResigning: boolean;
  resigns: () => void;
  draw: Draw;
  dispatch: Dispatch<GameAction>;
};

export const ChessGameContext = createContext<HeldChessGame>({
  id: '', kind: {type: 'local'}, played: game.start, hasCaughtUp: false, movesMadeHere: 0,
  reading: gameReading.of(game.start), sheet: scoreSheet.of([]), moveShown: 0, heard: '',
  goTo: () => undefined, slideTo: () => undefined, playing: false, playOrStop: () => undefined,
  pieceSlid: () => undefined,
  warned: '', isResigning: false, resigns: () => undefined,
  draw: {
    isOffered: false, mayOffer: false, said: '',
    offers: () => undefined, accepts: () => undefined, declines: () => undefined
  },
  dispatch: () => undefined
});
