import {placement} from '../../rules';
import {Square} from '../../squares';
import {Game, game} from '../game';

export const standingOn = (played: Game, square: Square): string =>
  placement.on(game.placement(played), square).named();
