import {maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {bishop} from './bishop';
import {king} from './king';
import {knight} from './knight';
import {Movement} from './movement';
import {pawn} from './pawn';
import {Kind, Piece, Placement, Side} from './piece';
import {queen} from './queen';
import {rook} from './rook';

const promotions = ['queen', 'rook', 'bishop', 'knight'] as const;

export type Promoted = typeof promotions[number];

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

const movements: Readonly<Record<Kind, Movement>> = {king, queen, rook, bishop, knight, pawn};

const reach = (placed: Placement, from: Square): readonly Square[] =>
  maybe(placed.get(from)).map(({side, kind}) => movements[kind].reach(placed, from, side)).orElse([]);

const ruleOf = (kind: Kind): string => movements[kind].rule;

const promotes = (placed: Placement, from: Square, to: Square): boolean =>
  maybe(placed.get(from)).map(({side, kind}) => kind === 'pawn' && pawn.promotesOn(side, to)).orElse(false);

export const pieces = {
  glyphOf, named, promotions, promotionNamed, sideNamed, otherSide, reach, ruleOf, promotes
};
