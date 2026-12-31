import {failure, has, maybe, Maybe, Result, success} from '@ryandur/sand';
import {Move, Square, squares} from '@components/chess';
import {pawn, pieces, Promoted} from '@components/chess/pieces';

type MoveReadFailure = 'unreadable';

const smallLetterOf = (kind: Promoted): string => pieces.letterOf(kind).toLowerCase();

const promotionLettered = (letter: string): Maybe<Promoted> =>
  maybe(pawn.promotions.find(kind => smallLetterOf(kind) === letter));

const squareNamed = (name: string): Maybe<Square> => maybe(squares.inOrder.find(square => square === name));

const moveIn = (written: string): Result<Move, MoveReadFailure> =>
  squareNamed(written.slice(0, 2)).and(squareNamed(written.slice(2, 4))).either(
    ([from, to]): Result<Move, MoveReadFailure> => success(
      promotionLettered(written.slice(4)).map((becomes): Move => ({from, to, becomes})).orElse({from, to})
    ),
    () => failure('unreadable')
  );

const readFrom = (written: string): Maybe<readonly Move[]> => Result.reduce.all(
  written.split(' ').filter(move => has(move)).map(moveIn),
  (moves: readonly Move[], move): Result<readonly Move[], MoveReadFailure> => success([...moves, move]),
  success([])
).toMaybe();

const written = ({from, to, becomes}: Move): string =>
  `${from}${to}${maybe(becomes).map(kind => smallLetterOf(kind)).orElse('')}`;

export const uciMoves = {readFrom, written};
