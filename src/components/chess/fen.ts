import {maybe, Maybe} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import {Piece, pieces, Board, OccupiedSquare, Side} from './pieces';
import {Rank, squares} from './squares';

export type Position = {readonly placed: Board; readonly turn: Side; readonly movesPlayed: number};

type Row = {readonly rank: Rank; readonly written: string};

const ranksAsWritten = [8, 7, 6, 5, 4, 3, 2, 1] as const;

const position = /^(?<rows>[1-8pnbrqkPNBRQK/]+) (?<turn>[wb]) \S+ \S+ \d+ (?<moveNumber>\d+)$/;

const emptySquare = ' ';

const pieceWritten = (letter: string): Maybe<Piece> => {
  const capital = letter.toUpperCase();
  return pieces.kindLettered(capital).map((kind): Piece => ({side: letter === capital ? 'white' : 'black', kind}));
};

const squareBySquare = (written: string): string =>
  written.replace(/[1-8]/g, count => emptySquare.repeat(Number(count)));

const piecesOn = ({rank, written}: Row): readonly OccupiedSquare[] => {
  const along = squareBySquare(written);
  return maybes.valuesIn(squares.onRank(rank).map((square, at) =>
    pieceWritten(along[at]).map((piece): OccupiedSquare => [square, piece])));
};

const rowsIn = (written: string): Maybe<readonly Row[]> => {
  const rows = written.split('/');
  const isWhole = rows.length === ranksAsWritten.length && rows.every(row => squareBySquare(row).length === 8);
  return maybe(isWhole ? ranksAsWritten.map((rank, at): Row => ({rank, written: rows[at]})) : undefined);
};

const movesBefore = (moveNumber: number, turn: Side): number => (moveNumber - 1) * 2 + (turn === 'black' ? 1 : 0);

const readFrom = (written: string): Maybe<Position> =>
  maybe(position.exec(written)?.groups).mBind(({rows, turn: letter, moveNumber}) => {
    const turn: Side = letter === 'w' ? 'white' : 'black';
    return rowsIn(rows).map((read): Position =>
      ({placed: new Map(read.flatMap(piecesOn)), turn, movesPlayed: movesBefore(Number(moveNumber), turn)}));
  });

export const fen = {readFrom};
