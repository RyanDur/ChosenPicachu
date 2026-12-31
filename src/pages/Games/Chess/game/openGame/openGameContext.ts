import {createContext, Dispatch} from 'react';
import {GameAction} from '@components/chess/game';
import {GameKind} from '../../gameKind';
import {OpenGame, openGame} from './openGame';
import {PlayerChoice} from './playerChoice';

type PageAction = PlayerChoice | Extract<
  GameAction,
  {readonly type: 'placeMoved' | 'pressed' | 'became' | 'released' | 'ended' | 'explained' | 'slid'}
>;

type HeldOpenGame = OpenGame & {
  readonly id: string;
  readonly kind: GameKind;
  readonly dispatch: Dispatch<PageAction>;
};

export type GameInPlay = Pick<
  HeldOpenGame,
  'kind' | 'played' | 'movesMadeHere' | 'draws' | 'isResigning' | 'hasHeardFromLichess' | 'dispatch'
>;

export const OpenGameContext = createContext<HeldOpenGame>({
  ...openGame.begun(), id: '', kind: {type: 'local'}, dispatch: () => undefined
});
