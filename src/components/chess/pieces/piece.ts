import {Square} from '../squares';
import {Kind} from './kinds';

export type Side = 'white' | 'black';
export type Piece = {readonly side: Side; readonly kind: Kind};
export type Placement = ReadonlyMap<Square, Piece>;
