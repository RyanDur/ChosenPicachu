import {Square} from '../../squares';
import {Game} from '../game';
import {gameChange} from '../gameChange';

export const pressedIn = (played: Game, ...pressed: readonly Square[]): Game =>
  pressed.reduce((now, square) => gameChange.reduce(now, gameChange.pressed({square})), played);
