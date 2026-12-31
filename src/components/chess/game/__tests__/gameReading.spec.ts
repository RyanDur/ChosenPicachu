import {Square, squares} from '../../squares';
import {pressedIn} from '../__test_support/pressedIn';
import {readyToCastle} from '../__test_support/readyToCastle';
import {Game, game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading, Offer} from '../gameReading';

describe('the square a piece came from', () => {
  const cameFrom = (played: Game, square: Square): Square | null =>
    gameReading.of(played).on(square).cameFrom().orNull();

  test('should be none before any piece is put down', () => {
    expect(cameFrom(pressedIn(game.start, 'e2'), 'e2')).toBeNull();
  });

  test('should be where the last piece put down started its move', () => {
    expect(cameFrom(pressedIn(game.start, 'e2', 'e4', 'g8', 'f6'), 'f6')).toBe('g8');
  });

  test('should be none for a piece put down a move earlier', () => {
    expect(cameFrom(pressedIn(game.start, 'e2', 'e4', 'g8', 'f6'), 'e4')).toBeNull();
  });

  test('should be the corner for a rook that castled', () => {
    expect(cameFrom(pressedIn(readyToCastle, 'e1', 'g1'), 'f1')).toBe('h1');
  });

  test('should be nowhere in a game come back to, whose last move was made before', () => {
    expect(cameFrom({...game.start, moves: [{from: 'e2', to: 'e4'}]}, 'e4')).toBeNull();
  });

  test('should be none once the piece has slid there, so the slide plays once', () => {
    expect(cameFrom(gameChange.reduce(pressedIn(game.start, 'e2', 'e4'), gameChange.slid()), 'e4')).toBeNull();
  });

  test('should still be known once the next piece is picked up', () => {
    expect(cameFrom(pressedIn(game.start, 'e2', 'e4', 'g8'), 'e4')).toBe('e2');
  });

  test('should still be nowhere when a piece is picked up in a game come back to', () => {
    expect(cameFrom(pressedIn({...game.start, moves: [{from: 'e2', to: 'e4'}]}, 'g8'), 'e4')).toBeNull();
  });
});

describe('the marks on the board', () => {
  const rookOpened = pressedIn(game.start, 'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'e7', 'e5');
  const rookPicked = pressedIn(rookOpened, 'a1');
  const offered = (played: Game, offer: Offer): readonly Square[] =>
    squares.inOrder.filter(square => gameReading.of(played).on(square).offer() === offer);

  test('should show a picked rook the empty squares it can move to', () => {
    expect(offered(rookPicked, 'canMove')).toEqual(['a2', 'a3', 'a4', 'a5', 'a6']);
  });

  test('should show a picked rook the piece it can take', () => {
    expect(offered(rookPicked, 'canTake')).toEqual(['a7']);
  });

  test('should show a knight picked up in a new game f3 and h3, and no other square', () => {
    const knightPicked = pressedIn(game.start, 'g1');

    expect([offered(knightPicked, 'canMove'), offered(knightPicked, 'canTake')]).toEqual([['f3', 'h3'], []]);
  });

  test('should show a picked pawn the square ahead and the piece on its diagonal, and no empty diagonal', () => {
    const pawnPicked = pressedIn(game.start, 'e2', 'e4', 'd7', 'd5', 'e4');

    expect([offered(pawnPicked, 'canMove'), offered(pawnPicked, 'canTake')]).toEqual([['e5'], ['d5']]);
  });

  test('should say in an empty square’s name that the piece can move there', () => {
    expect(gameReading.of(rookPicked).on('a4').named()).toBe('a4, empty, your piece can move here');
  });

  test('should say in a piece’s name that it can be taken', () => {
    expect(gameReading.of(rookPicked).on('a7').named()).toBe('a7, black pawn, your piece can take here');
  });

  test('should be on no square while nothing is picked', () => {
    expect(offered(rookOpened, 'none')).toEqual(squares.inOrder);
  });

  test('should be gone once the piece is let go', () => {
    expect(offered(gameChange.reduce(rookPicked, gameChange.released()), 'none')).toEqual(squares.inOrder);
  });

  test('should be gone once the piece is put down', () => {
    expect(offered(pressedIn(rookPicked, 'a7'), 'none')).toEqual(squares.inOrder);
  });

  test('should stay while a refused move leaves the piece in hand', () => {
    expect(offered(pressedIn(rookPicked, 'c3'), 'canTake')).toEqual(['a7']);
  });
});

describe('going back through a finished game', () => {
  const resigned = (played: Game): Game => gameChange.reduce(played, gameChange.resigned(played));
  const finished = resigned(pressedIn(game.start, 'e2', 'e4', 'f7', 'f6', 'd1', 'h5', 'g7', 'g6'));

  test('should stand the pieces as they stood after the move shown', () => {
    const twoMoveReading = gameReading.of(finished, {upTo: 2, steppedForward: false});

    expect((['e4', 'f6', 'd1', 'h5'] as const).map(square => twoMoveReading.on(square).named()))
      .toEqual(['e4, white pawn', 'f6, black pawn', 'd1, white queen', 'h5, empty']);
  });

  test('should show the starting position before the first move', () => {
    expect(gameReading.of(finished, {upTo: 0, steppedForward: false}).on('e2').named()).toBe('e2, white pawn');
  });

  test('should still say how the game ended', () => {
    expect(gameReading.of(finished, {upTo: 2, steppedForward: false}).said()).toBe('White resigned. Black wins.');
  });

  test('should mark the king that was in check at the move shown', () => {
    expect(gameReading.of(finished, {upTo: 3, steppedForward: false}).on('e8').isInCheck()).toBe(true);
  });

  test('should not mark a king once the move shown is after its check', () => {
    expect(gameReading.of(finished, {upTo: 4, steppedForward: false}).on('e8').isInCheck()).toBe(false);
  });

  test('should slide the move shown on a step forward', () => {
    expect(gameReading.of(finished, {upTo: 3, steppedForward: true}).on('h5').cameFrom().orNull()).toBe('d1');
  });

  test('should slide nothing on any other step', () => {
    expect(gameReading.of(finished, {upTo: 3, steppedForward: false}).on('h5').cameFrom().orNull()).toBeNull();
  });

  test('should not slide the last move again when it is gone back to', () => {
    expect(gameReading.of(finished, {upTo: 4, steppedForward: false}).on('g6').cameFrom().orNull()).toBeNull();
  });

  test('should name the piece the players see when they press one', () => {
    const pressedWhileBack = pressedIn(finished, 'd1');

    expect(gameReading.of(pressedWhileBack, {upTo: 2, steppedForward: false}).heard())
      .toBe('White queen, d1. The game is over, so no piece can move.');
  });
});
