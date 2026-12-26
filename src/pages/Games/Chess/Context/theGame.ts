import {createContext, Dispatch} from 'react';
import {TimeLeft} from '../clock';
import {game, Game, GameAction, Reading, ScoreSheet, scoreSheet} from '../model';
import {GameKind} from '../kept';
import {MoveInTheList} from './movesList';
import {GoTo} from './useMoveShown';

type TheDraw = {
  readonly isOffered: boolean;
  readonly mayOffer: boolean;
  readonly said: string;
  readonly offers: () => void;
  readonly accepts: () => void;
  readonly declines: () => void;
};

type ListOfMoves = {
  readonly on: (at: number) => MoveInTheList;
  readonly sends: (at: number) => void;
  readonly focusCameIn: () => void;
};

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
  pieceSlid: () => void;
  listOfMoves: ListOfMoves;
  warned: string;
  isResigning: boolean;
  resigns: () => void;
  draw: TheDraw;
  dispatch: Dispatch<GameAction>;
};

export const TheGame = createContext<TheGame>({
  id: '', kind: {type: 'local'}, played: game.start, hasCaughtUp: false, movesMadeHere: 0,
  reading: game.read(game.start), sheet: scoreSheet.of([]), moveShown: 0, heard: '',
  goTo: () => undefined, slideTo: () => undefined, playing: false, playOrStop: () => undefined,
  pieceSlid: () => undefined,
  listOfMoves: {
    sends: () => undefined,
    focusCameIn: () => undefined, on: () => ({focusKey: () => 'move', takesTheFocus: () => false})
  },
  warned: '', isResigning: false, resigns: () => undefined,
  draw: {
    isOffered: false, mayOffer: false, said: '',
    offers: () => undefined, accepts: () => undefined, declines: () => undefined
  },
  dispatch: () => undefined
});
