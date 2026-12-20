import {failure, has, maybe, Maybe, Result, success} from '@ryandur/sand';
import {Move, Square, squares} from '../model';

type Unreadable = 'unreadable';

const becoming: Readonly<Partial<Record<string, Move['becomes']>>> = {
  q: 'queen', r: 'rook', b: 'bishop', n: 'knight'
};

const squareNamed = (name: string): Maybe<Square> => maybe(squares.inOrder.find(square => square === name));

const moveIn = (written: string): Result<Move, Unreadable> =>
  squareNamed(written.slice(0, 2)).and(squareNamed(written.slice(2, 4))).either(
    ([from, to]): Result<Move, Unreadable> => success(
      maybe(becoming[written.slice(4)]).map((becomes): Move => ({from, to, becomes})).orElse({from, to})
    ),
    () => failure('unreadable')
  );

const readFrom = (written: string): Maybe<readonly Move[]> => Result.reduce.all(
  written.split(' ').filter(move => has(move)).map(moveIn),
  (moves: readonly Move[], move): Result<readonly Move[], Unreadable> => success([...moves, move]),
  success([])
).toMaybe();

export const uciMoves = {readFrom};
