import {createContext, Dispatch} from 'react';
import {TimeLeft} from '@components/chess/clock';
import {game, Game, GameAction, Reading, ScoreSheet, scoreSheet, Square} from '@components/chess';
import {GameKind} from '../keptGames';
import {PlaceForTheFocus} from '../usePlaceForTheFocus';
import {FocusOnAnItem} from './keyedFocus';
import {GoTo} from './useMoveShown';

type Draw = {
  readonly isOffered: boolean;
  readonly mayOffer: boolean;
  readonly said: string;
  readonly offers: () => void;
  readonly accepts: () => void;
  readonly declines: () => void;
};

type FocusInTheMoves = {
  readonly on: (at: number) => FocusOnAnItem;
  readonly sends: (at: number) => void;
  readonly cameIn: () => void;
};

type FocusOnTheBoard = {
  readonly on: (square: Square) => FocusOnAnItem;
  readonly stepped: (from: Square, to: Square) => void;
  readonly sends: (square: Square) => void;
  readonly cameIn: () => void;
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
  goTo: GoTo;
  slideTo: GoTo;
  playing: boolean;
  playOrStop: () => void;
  pieceSlid: () => void;
  focusInTheMoves: FocusInTheMoves;
  focusOnTheBoard: FocusOnTheBoard;
  region: PlaceForTheFocus;
  chatHeading: PlaceForTheFocus;
  warned: string;
  isResigning: boolean;
  resigns: () => void;
  draw: Draw;
  dispatch: Dispatch<GameAction>;
};

export const ChessGameContext = createContext<HeldChessGame>({
  id: '', kind: {type: 'local'}, played: game.start, hasCaughtUp: false, movesMadeHere: 0,
  reading: game.read(game.start), sheet: scoreSheet.of([]), moveShown: 0, heard: '',
  goTo: () => undefined, slideTo: () => undefined, playing: false, playOrStop: () => undefined,
  pieceSlid: () => undefined,
  focusInTheMoves: {
    sends: () => undefined,
    cameIn: () => undefined, on: () => ({focusKey: () => 'move', takesTheFocus: () => false})
  },
  focusOnTheBoard: {
    on: square => ({focusKey: () => square, takesTheFocus: () => false}),
    stepped: () => undefined, sends: () => undefined, cameIn: () => undefined
  },
  region: {keeps: () => undefined, takesTheFocus: () => undefined},
  chatHeading: {keeps: () => undefined, takesTheFocus: () => undefined},
  warned: '', isResigning: false, resigns: () => undefined,
  draw: {
    isOffered: false, mayOffer: false, said: '',
    offers: () => undefined, accepts: () => undefined, declines: () => undefined
  },
  dispatch: () => undefined
});
