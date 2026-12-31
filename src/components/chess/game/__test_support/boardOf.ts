import {Board} from '../../pieces';
import {Game, game} from '../game';

export const boardOf = (played: Game): Board => game.still(played).position.placed;
