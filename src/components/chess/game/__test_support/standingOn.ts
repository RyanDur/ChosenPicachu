import {placement} from '../../rules';
import {Square} from '../../squares';
import {Game} from '../game';
import {placementOf} from './placementOf';

export const standingOn = (played: Game, square: Square): string =>
  placement.on(placementOf(played), square).named();
