import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {bishop} from './bishop';
import {Board, board} from './board';
import {Kind, kinds} from './kinds';
import {king} from './king';
import {knight} from './knight';
import {pawn} from './pawn';
import {Piece, Side} from './piece';
import {PieceLetter, PieceProfile} from './pieceProfile';
import {queen} from './queen';
import {rook} from './rook';

const profiles: Readonly<Record<Kind, PieceProfile>> = {king, queen, rook, bishop, knight, pawn};

const glyphOf = (kind: Kind): string => profiles[kind].glyph;

const letterOf = (kind: Kind): PieceLetter => profiles[kind].letter;

const kindLettered = (letter: string): Maybe<Kind> => maybe(kinds.find(kind => letterOf(kind) === letter));

const named = ({side, kind}: Piece): string => `${side} ${kind}`;

const capitalized = (word: string): string => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

const nameOf = (kind: Kind): string => capitalized(kind);

const sideNamed = (side: Side): string => capitalized(side);

const otherSides: Readonly<Record<Side, Side>> = {white: 'black', black: 'white'};

const otherSide = (side: Side): Side => otherSides[side];

const reach = (placed: Board, from: Square): readonly Square[] =>
  board.pieceOn(placed, from).map(({side, kind}) => profiles[kind].reach(placed, from, side)).orElse([]);

const ruleOf = (kind: Kind): string => profiles[kind].rule;

const promotes = (placed: Board, from: Square, to: Square): boolean =>
  board.pieceOn(placed, from).map(({side, kind}) => kind === 'pawn' && pawn.promotesOn(side, to)).orElse(false);

export const pieces = {
  nameOf, glyphOf, letterOf, kindLettered, named, sideNamed, otherSide, reach, ruleOf, promotes
};
