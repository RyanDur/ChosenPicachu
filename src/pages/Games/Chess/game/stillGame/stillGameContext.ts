import {createContext} from 'react';
import {PlayersTimeLeft, TimeLeft} from '../../clock';
import {GameKind} from '../../keptGames';
import {game, StillBoard} from '../../model';

export type StillGame = StillBoard & {
  readonly id: string;
  readonly kind: GameKind;
  readonly timeLeft?: TimeLeft;
  readonly playersTimeLeft?: PlayersTimeLeft;
};

export const StillGameContext = createContext<StillGame>({id: '', kind: {type: 'local'}, ...game.still(game.start)});
