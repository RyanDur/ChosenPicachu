import {Move} from '../../move';
import {Board} from '../../pieces';
import {scoreSheet} from '../scoreSheet';

export const formally = (placed: Board, move: Move): string => scoreSheet.written(placed, move).formal;
