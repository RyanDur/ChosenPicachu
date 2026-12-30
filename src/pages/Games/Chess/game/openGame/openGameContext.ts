import {createContext, Dispatch} from 'react';
import {game, GameAction} from '@components/chess/game';
import {GameKind} from '../../gameKind';
import {draws} from '../draws';
import {OpenGame} from './openGame';
import {PlayerChoice} from './openGameChange';

type HeldOpenGame = OpenGame & {
  readonly id: string;
  readonly kind: GameKind;
  readonly dispatch: Dispatch<GameAction | PlayerChoice>;
};

export const OpenGameContext = createContext<HeldOpenGame>({
  id: '', kind: {type: 'local'}, played: game.start, movesMadeHere: 0, draws: draws.none, isResigning: false,
  hasHeardFromLichess: false, everKept: false, newlyNotKept: false,
  dispatch: () => undefined
});
