import {Move} from '../../move';
import {board} from '../../pieces';
import {placement} from '../../rules';
import {squares} from '../../squares';
import {boardOf} from '../__test_support/boardOf';
import {pressedIn} from '../__test_support/pressedIn';
import {readyToCastle} from '../__test_support/readyToCastle';
import {standingOn} from '../__test_support/standingOn';
import {game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading} from '../gameReading';

const queenSideReady = pressedIn(
  game.start, 'e2', 'e4', 'd7', 'd5', 'a2', 'a3', 'b8', 'c6', 'b2', 'b3', 'c8', 'g4', 'f2', 'f3', 'd8', 'd6', 'h2', 'h3'
);

describe('taking in passing', () => {
  const takenEnPassant = pressedIn(game.start, 'e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'e5', 'd6');

  test('should stand the pawn behind the one it took, and take that one off the board', () => {
    expect((['d5', 'd6', 'e5'] as const).map(square => standingOn(takenEnPassant, square)))
      .toEqual(['d5, empty', 'd6, white pawn', 'e5, empty']);
  });

  test('should not happen to a piece beside a pawn that takes on a diagonal', () => {
    const played = pressedIn(game.start, 'd2', 'd4', 'd7', 'd5', 'e2', 'e4', 'a7', 'a6', 'e4', 'd5');

    expect(standingOn(played, 'd4')).toBe('d4, white pawn');
  });

  test('should be offered as a take, though the square is empty', () => {
    const pickedUp = pressedIn(game.start, 'e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'e5');

    expect(gameReading.of(pickedUp).on('d6').named()).toBe('d6, empty, your piece can take here');
  });

  test('should leave the square straight ahead offered as a move', () => {
    const pickedUp = pressedIn(game.start, 'e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'e5');

    expect(gameReading.of(pickedUp).on('e6').named()).toBe('e6, empty, your piece can move here');
  });

  test('should be heard as taking a pawn in passing', () => {
    expect(gameReading.of(takenEnPassant).heard())
      .toBe('White pawn, e5 to d6, taking a pawn in passing. Black to move');
  });
});

describe('castling', () => {
  test('should stand the king and the rook beside each other on the king’s side', () => {
    const played = pressedIn(readyToCastle, 'e1', 'g1');

    expect((['e1', 'f1', 'g1', 'h1'] as const).map(square => standingOn(played, square)))
      .toEqual(['e1, empty', 'f1, white rook', 'g1, white king', 'h1, empty']);
  });

  test('should stand the king and the rook beside each other on the queen’s side', () => {
    const played = pressedIn(queenSideReady, 'e8', 'c8');

    expect((['a8', 'c8', 'd8', 'e8'] as const).map(square => standingOn(played, square)))
      .toEqual(['a8, empty', 'c8, black king', 'd8, black rook', 'e8, empty']);
  });

  test('should be heard as castling on the king’s side', () => {
    expect(gameReading.of(pressedIn(readyToCastle, 'e1', 'g1')).heard())
      .toBe('White castles on the king’s side. Black to move');
  });

  test('should be heard as castling on the queen’s side', () => {
    expect(gameReading.of(pressedIn(queenSideReady, 'e8', 'c8')).heard())
      .toBe('Black castles on the queen’s side. White to move');
  });

  test('should be offered to a king that can castle', () => {
    expect(gameReading.of(pressedIn(readyToCastle, 'e1')).on('g1').offer()).toBe('canMove');
  });
});

describe('taking a piece', () => {
  const taken = pressedIn(game.start, 'e2', 'e4', 'd7', 'd5', 'e4', 'd5');

  test('should stand the picked piece on the square of the piece it takes', () => {
    expect(standingOn(taken, 'd5')).toBe('d5, white pawn');
  });

  test('should leave one piece fewer on the board', () => {
    expect(board.everyPiece(boardOf(taken))).toHaveLength(board.everyPiece(placement.starting).length - 1);
  });

  test('should let go of the piece that took', () => {
    expect(taken.picked).toBeUndefined();
  });

  test('should pass the turn', () => {
    expect(game.turn(taken)).toBe('black');
  });

  test('should be heard with what was taken', () => {
    expect(gameReading.of(taken).heard()).toBe('White pawn, e4 to d5, taking a pawn. Black to move');
  });

  test('should be heard with the kind of piece that stood there, not the kind that took it', () => {
    const bishopTakes = pressedIn(game.start, 'e2', 'e4', 'b8', 'c6', 'f1', 'b5', 'a7', 'a6', 'b5', 'c6');

    expect(gameReading.of(bishopTakes).heard()).toBe('White bishop, b5 to c6, taking a knight. Black to move');
  });
});

describe('a pawn that reaches the last row', () => {
  const oneStepAway = pressedIn(game.start,
    'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'c8', 'b7', 'a6', 'b7', 'b8', 'c6');
  const reached = pressedIn(oneStepAway, 'b7', 'b8');

  test('should stay where it was until a piece is chosen', () => {
    expect(standingOn(reached, 'b7')).toBe('b7, white pawn');
  });

  test('should keep the turn until a piece is chosen', () => {
    expect(game.turn(reached)).toBe('white');
  });

  test('should become the piece chosen', () => {
    expect(standingOn(gameChange.reduce(reached, gameChange.became({kind: 'queen'})), 'b8')).toBe('b8, white queen');
  });

  test('should pass the turn once a piece is chosen', () => {
    expect(game.turn(gameChange.reduce(reached, gameChange.became({kind: 'queen'})))).toBe('black');
  });

  test('should become a piece of its own side on Black’s last row', () => {
    const blackReached = pressedIn(game.start,
      'a2', 'a3', 'b7', 'b5', 'h2', 'h3', 'b5', 'b4', 'b1', 'c3', 'b4', 'a3', 'h3', 'h4', 'a3', 'b2', 'h4', 'h5',
      'b2', 'b1');

    expect(standingOn(gameChange.reduce(blackReached, gameChange.became({kind: 'rook'})), 'b1')).toBe('b1, black rook');
  });

  test('should be heard as the pawn that moved and what it became', () => {
    expect(gameReading.of(gameChange.reduce(reached, gameChange.became({kind: 'knight'}))).heard())
      .toBe('White pawn, b7 to b8, becoming a knight. Black to move');
  });

  test('should be heard with what it took and then what it became', () => {
    const taken = gameChange.reduce(pressedIn(oneStepAway, 'b7', 'a8'), gameChange.became({kind: 'queen'}));

    expect(gameReading.of(taken).heard())
      .toBe('White pawn, b7 to a8, taking a rook, becoming a queen. Black to move');
  });

  test('should stay where it was when the move is taken back', () => {
    expect(boardOf(gameChange.reduce(reached, gameChange.released()))).toEqual(boardOf(oneStepAway));
  });

  test('should be let go when the move is taken back', () => {
    expect(gameChange.reduce(reached, gameChange.released()).picked).toBeUndefined();
  });

  test('should become nothing once the move is taken back', () => {
    const takenBack = gameChange.reduce(reached, gameChange.released());

    expect(gameChange.reduce(takenBack, gameChange.became({kind: 'queen'}))).toBe(takenBack);
  });

  test('should find its choice on each square of the last row it can move to', () => {
    const picked = gameReading.of(pressedIn(oneStepAway, 'b7'));

    expect(squares.inOrder.filter(square => picked.on(square).promotes())).toEqual(['a8', 'b8']);
  });

  test('should be the only kind of piece with a choice there', () => {
    const rookCanTake = gameReading.of(pressedIn(oneStepAway, 'a1')).on('a8');

    expect([rookCanTake.offer(), rookCanTake.promotes()]).toEqual(['canTake', false]);
  });

  test('should stop asking what the pawn becomes when another tab moves', () => {
    const chosenElsewhere: readonly Move[] = [...reached.moves, {from: 'b7', to: 'b8', becomes: 'rook'}];

    expect(gameChange.reduce(reached, gameChange.playedElsewhere({record: {moves: chosenElsewhere}})).promoting)
      .toBeUndefined();
  });
});
