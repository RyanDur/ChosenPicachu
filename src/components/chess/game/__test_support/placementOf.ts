import {Placement} from '../../pieces';
import {Game, game} from '../game';

export const placementOf = (played: Game): Placement => game.still(played).position.placed;
