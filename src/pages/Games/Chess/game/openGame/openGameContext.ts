import {createContext, Dispatch} from 'react';
import {GameAction} from '@components/chess/game';
import {GameKind} from '../../gameKind';
import {OpenGame, openGame} from './openGame';
import {PlayerChoice} from './playerChoice';

type HeldOpenGame = OpenGame & {
  readonly id: string;
  readonly kind: GameKind;
  readonly dispatch: Dispatch<GameAction | PlayerChoice>;
};

export type GameInPlay = Pick<
  HeldOpenGame,
  'kind' | 'played' | 'movesMadeHere' | 'draws' | 'isResigning' | 'hasHeardFromLichess' | 'dispatch'
>;

export const OpenGameContext = createContext<HeldOpenGame>({
  ...openGame.begun(), id: '', kind: {type: 'local'}, dispatch: () => undefined
});
