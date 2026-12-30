import {Move} from '../../move';
import {Placement} from '../../pieces';
import {scoreSheet} from '../scoreSheet';

export const formally = (placed: Placement, move: Move): string => scoreSheet.written(placed, move).formal;
