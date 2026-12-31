import {Square} from '../squares';
import {Piece} from './piece';

export type Board = ReadonlyMap<Square, Piece>;
