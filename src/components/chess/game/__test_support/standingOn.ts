import {placement} from '../../rules';
import {Square} from '../../squares';
import {Game} from '../game';
import {boardOf} from './boardOf';

export const standingOn = (played: Game, square: Square): string =>
  placement.on(boardOf(played), square).named();
