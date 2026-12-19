import {maybe, Maybe} from '@ryandur/sand';
import {Square} from './squares';
import {Piece, Side} from './pieces';

type Path = {readonly from: Square; readonly to: Square};

export type Castle = {
  readonly side: Side;
  readonly wing: 'king' | 'queen';
  readonly king: Path;
  readonly rook: Path;
  readonly between: readonly Square[];
  readonly kingStandsOn: readonly Square[];
};

const all: readonly Castle[] = [
  {
    side: 'white', wing: 'king', king: {from: 'e1', to: 'g1'}, rook: {from: 'h1', to: 'f1'},
    between: ['f1', 'g1'], kingStandsOn: ['e1', 'f1', 'g1']
  },
  {
    side: 'white', wing: 'queen', king: {from: 'e1', to: 'c1'}, rook: {from: 'a1', to: 'd1'},
    between: ['b1', 'c1', 'd1'], kingStandsOn: ['e1', 'd1', 'c1']
  },
  {
    side: 'black', wing: 'king', king: {from: 'e8', to: 'g8'}, rook: {from: 'h8', to: 'f8'},
    between: ['f8', 'g8'], kingStandsOn: ['e8', 'f8', 'g8']
  },
  {
    side: 'black', wing: 'queen', king: {from: 'e8', to: 'c8'}, rook: {from: 'a8', to: 'd8'},
    between: ['b8', 'c8', 'd8'], kingStandsOn: ['e8', 'd8', 'c8']
  }
];

const madeBy = ({side, kind}: Piece, {from, to}: Path): Maybe<Castle> =>
  maybe(all.find(castle =>
    kind === 'king' && castle.side === side && castle.king.from === from && castle.king.to === to));

export const castles = {madeBy};
