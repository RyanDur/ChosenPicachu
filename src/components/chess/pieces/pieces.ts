import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {bishop} from './bishop';
import {Kind, kinds} from './kinds';
import {king} from './king';
import {knight} from './knight';
import {pawn, Promoted} from './pawn';
import {Piece, Placement, Side} from './piece';
import {PieceLetter, PieceProfile} from './pieceProfile';
import {queen} from './queen';
import {rook} from './rook';

const profiles: Readonly<Record<Kind, PieceProfile>> = {king, queen, rook, bishop, knight, pawn};

const glyphOf = (kind: Kind): string => profiles[kind].glyph;

const letterOf = (kind: Kind): PieceLetter => profiles[kind].letter;

const kindLettered = (letter: string): Maybe<Kind> => maybe(kinds.find(kind => letterOf(kind) === letter));

const named = ({side, kind}: Piece): string => `${side} ${kind}`;

const capitalized = (word: string): string => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

const promotionNamed = (kind: Promoted): string => capitalized(kind);

const sideNamed = (side: Side): string => capitalized(side);

const otherSides: Readonly<Record<Side, Side>> = {white: 'black', black: 'white'};

const otherSide = (side: Side): Side => otherSides[side];

const reach = (placed: Placement, from: Square): readonly Square[] =>
  maybe(placed.get(from)).map(({side, kind}) => profiles[kind].reach(placed, from, side)).orElse([]);

const ruleOf = (kind: Kind): string => profiles[kind].rule;

const promotes = (placed: Placement, from: Square, to: Square): boolean =>
  maybe(placed.get(from)).map(({side, kind}) => kind === 'pawn' && pawn.promotesOn(side, to)).orElse(false);

export const pieces = {
  glyphOf, letterOf, kindLettered, named, promotionNamed, sideNamed, otherSide, reach, ruleOf, promotes
};
