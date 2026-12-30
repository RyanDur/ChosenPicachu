import {failure, has, maybe, Maybe, Result, success} from '@ryandur/sand';
import {Move, Square, squares} from '@components/chess';
import {Promoted} from '@components/chess/pieces';

type MoveReadFailure = 'unreadable';

const becoming: Readonly<Partial<Record<string, Move['becomes']>>> = {
  q: 'queen', r: 'rook', b: 'bishop', n: 'knight'
};

const letters: Readonly<Record<Promoted, string>> = {queen: 'q', rook: 'r', bishop: 'b', knight: 'n'};

const squareNamed = (name: string): Maybe<Square> => maybe(squares.inOrder.find(square => square === name));

const moveIn = (written: string): Result<Move, MoveReadFailure> =>
  squareNamed(written.slice(0, 2)).and(squareNamed(written.slice(2, 4))).either(
    ([from, to]): Result<Move, MoveReadFailure> => success(
      maybe(becoming[written.slice(4)]).map((becomes): Move => ({from, to, becomes})).orElse({from, to})
    ),
    () => failure('unreadable')
  );

const readFrom = (written: string): Maybe<readonly Move[]> => Result.reduce.all(
  written.split(' ').filter(move => has(move)).map(moveIn),
  (moves: readonly Move[], move): Result<readonly Move[], MoveReadFailure> => success([...moves, move]),
  success([])
).toMaybe();

const written = ({from, to, becomes}: Move): string =>
  `${from}${to}${maybe(becomes).map(kind => letters[kind]).orElse('')}`;

export const uciMoves = {readFrom, written};
