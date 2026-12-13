export type Side = 'white' | 'black';
export type Kind = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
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

export const pieces = {glyphOf, named};
