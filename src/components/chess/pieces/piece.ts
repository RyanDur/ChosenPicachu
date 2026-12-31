import {Kind} from './kinds';

export type Side = 'white' | 'black';
export type Piece = {readonly side: Side; readonly kind: Kind};
