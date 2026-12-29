export type Side = 'white' | 'black';
export type Kind = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';

const promotions = ['queen', 'rook', 'bishop', 'knight'] as const;

export type Promoted = typeof promotions[number];
export type Piece = {readonly side: Side; readonly kind: Kind};

const glyphs: Readonly<Record<Kind, string>> = {
  king: '♚',
  queen: '♛',
  rook: '♜',
  bishop: '♝',
  knight: '♞',
  pawn: '♟\uFE0E'
};

const glyphOf = (kind: Kind): string => glyphs[kind];

const named = ({side, kind}: Piece): string => `${side} ${kind}`;

const promotionNames: Readonly<Record<Promoted, string>> = {
  queen: 'Queen', rook: 'Rook', bishop: 'Bishop', knight: 'Knight'
};

const promotionNamed = (kind: Promoted): string => promotionNames[kind];

const sideNames: Readonly<Record<Side, string>> = {white: 'White', black: 'Black'};

const sideNamed = (side: Side): string => sideNames[side];

const otherSides: Readonly<Record<Side, Side>> = {white: 'black', black: 'white'};

const otherSide = (side: Side): Side => otherSides[side];

export const pieces = {glyphOf, named, promotions, promotionNamed, sideNamed, otherSide};
