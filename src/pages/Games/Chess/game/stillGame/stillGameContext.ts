import {createContext} from 'react';
import {PlayersTimeLeft, TimeLeft} from '@components/chess/clock';
import {game, StillBoard} from '@components/chess/game';
import {GameKind} from '../../gameKind';

export type StillGame = StillBoard & {
  readonly id: string;
  readonly kind: GameKind;
  readonly timeLeft?: TimeLeft;
  readonly playersTimeLeft?: PlayersTimeLeft;
};

export const StillGameContext = createContext<StillGame>({id: '', kind: {type: 'local'}, ...game.still(game.start)});
