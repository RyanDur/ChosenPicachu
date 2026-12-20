import {createContext} from 'react';
import {TimeLeft} from '../clock';
import {GameKind} from '../kept';
import {game, StillBoard} from '../model';

export type TheStillGame = StillBoard & {
  readonly id: string;
  readonly kind: GameKind;
  readonly timeLeft?: TimeLeft;
};

export const TheStillGame = createContext<TheStillGame>({id: '', kind: {type: 'local'}, ...game.still(game.start)});
