import {Square} from '../squares';

export type Side = 'white' | 'black';
export type Kind = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
export type Piece = {readonly side: Side; readonly kind: Kind};
export type Placement = ReadonlyMap<Square, Piece>;
