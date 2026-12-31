import {squares} from '../../squares';
import {boardOf} from '../__test_support/boardOf';
import {pressedIn} from '../__test_support/pressedIn';
import {game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading} from '../gameReading';

describe('resigning', () => {
  const whitePawnOut = pressedIn(game.start, 'e2', 'e4');
  const blackResigned = gameChange.reduce(whitePawnOut, gameChange.resigned(whitePawnOut));

  test('should end the game', () => {
    expect(gameReading.of(blackResigned).hasEnded()).toBe(true);
  });

  test('should say that Black resigned and White wins on Black’s move', () => {
    expect(gameReading.of(blackResigned).said()).toBe('Black resigned. White wins.');
  });

  test('should say that White resigned and Black wins on White’s move', () => {
    expect(gameReading.of(gameChange.reduce(game.start, gameChange.resigned(game.start))).said())
      .toBe('White resigned. Black wins.');
  });

  test('should be heard alone, without the last move', () => {
    expect(gameReading.of(blackResigned).heard()).toBe('Black resigned. White wins.');
  });

  test('should leave neither side to move', () => {
    expect([gameReading.of(blackResigned).isToMove('white'), gameReading.of(blackResigned).isToMove('black')])
      .toEqual([false, false]);
  });

  test('should leave the pieces where they stood', () => {
    expect(boardOf(blackResigned)).toEqual(boardOf(whitePawnOut));
  });

  test('should let go of a picked piece', () => {
    const holding = pressedIn(whitePawnOut, 'd7');

    expect(gameChange.reduce(holding, gameChange.resigned(holding)).picked).toBeUndefined();
  });

  test('should stay when what a pawn becomes is chosen after it', () => {
    const choosing = pressedIn(
      game.start, 'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'h7', 'h6', 'a6', 'a7', 'h6', 'h5', 'a7', 'b8'
    );
    const resigned = gameChange.reduce(choosing, gameChange.resigned(choosing));

    expect(gameReading.of(gameChange.reduce(resigned, gameChange.became({kind: 'queen'}))).said())
      .toBe('White resigned. Black wins.');
  });
});

describe('agreeing a draw', () => {
  const drawn = gameChange.reduce(pressedIn(game.start, 'e2', 'e4'), gameChange.drawAgreed());

  test('should end the game', () => {
    expect(gameReading.of(drawn).hasEnded()).toBe(true);
  });

  test('should say that the players agreed it', () => {
    expect(gameReading.of(drawn).said()).toBe('The players agreed a draw.');
  });
});

describe('a game that has ended', () => {
  const drawn = gameChange.reduce(pressedIn(game.start, 'e2', 'e4'), gameChange.drawAgreed());

  test('should pick nothing up', () => {
    expect(pressedIn(drawn, 'd7').picked).toBeUndefined();
  });

  test('should put the reader’s place on a pressed square', () => {
    expect(pressedIn(drawn, 'd7').place).toBe('d7');
  });

  test('should stay ended when the player lets go', () => {
    expect(gameReading.of(gameChange.reduce(drawn, gameChange.released())).hasEnded()).toBe(true);
  });
});

describe('a check', () => {
  const inCheck = pressedIn(game.start, 'e2', 'e4', 'f7', 'f6', 'd1', 'h5');
  const reason = 'That move was turned away. Your king is in check, and that move does not end the check.';

  test('should be said before whose move it is', () => {
    expect(gameReading.of(inCheck).said()).toBe('Check. Black to move');
  });

  test('should be heard after the move that gave it', () => {
    expect(gameReading.of(inCheck).heard()).toBe('White queen, d1 to h5. Check. Black to move');
  });

  test('should be in the name of the king’s square', () => {
    expect(gameReading.of(inCheck).on('e8').named()).toBe('e8, black king, in check');
  });

  test('should come after the pick in the name of the king’s square', () => {
    expect(gameReading.of(pressedIn(inCheck, 'e8')).on('e8').named()).toBe('e8, black king, picked up, in check');
  });

  test('should show on the king’s square and no other', () => {
    expect(squares.inOrder.filter(square => gameReading.of(inCheck).on(square).isInCheck())).toEqual(['e8']);
  });

  test('should keep the piece in hand when a move does not end it', () => {
    const turnedAway = pressedIn(inCheck, 'a7', 'a6');

    expect([turnedAway.picked, gameReading.of(turnedAway).refusalSaid()]).toEqual(['a7', reason]);
  });

  test('should be over once a piece is put in the way', () => {
    const blocked = pressedIn(inCheck, 'g7', 'g6');

    expect([gameReading.of(blocked).said(), gameReading.of(blocked).on('e8').named()])
      .toEqual(['White to move', 'e8, black king']);
  });

  test('should give way to the result when the player in check resigns', () => {
    expect(gameReading.of(gameChange.reduce(inCheck, gameChange.resigned(inCheck))).said())
      .toBe('Black resigned. White wins.');
  });
});

describe('a checkmate', () => {
  const blackWon = pressedIn(game.start, 'f2', 'f3', 'e7', 'e5', 'g2', 'g4', 'd8', 'h4');
  const whiteWon = pressedIn(
    game.start, 'e2', 'e4', 'e7', 'e5', 'f1', 'c4', 'b8', 'c6', 'd1', 'h5', 'g8', 'f6', 'h5', 'f7'
  );

  test('should say that Black wins when White has no move left', () => {
    expect(gameReading.of(blackWon).said()).toBe('Checkmate. Black wins.');
  });

  test('should say that White wins when Black has no move left', () => {
    expect(gameReading.of(whiteWon).said()).toBe('Checkmate. White wins.');
  });

  test('should be heard after the move that gave it', () => {
    expect(gameReading.of(blackWon).heard()).toBe('Black queen, d8 to h4. Checkmate. Black wins.');
  });

  test('should leave neither side to move', () => {
    expect([gameReading.of(blackWon).isToMove('white'), gameReading.of(blackWon).isToMove('black')])
      .toEqual([false, false]);
  });

  test('should turn away a press on a piece, because the game is over', () => {
    expect(gameReading.of(pressedIn(blackWon, 'a2')).refusalSaid()).toBe('The game is over, so no piece can move.');
  });

  test('should keep the king named as in check', () => {
    expect(gameReading.of(blackWon).on('e1').named()).toBe('e1, white king, in check');
  });
});

describe('a stalemate', () => {
  const drawn = pressedIn(
    game.start, 'e2', 'e3', 'a7', 'a5', 'd1', 'h5', 'a8', 'a6', 'h5', 'a5', 'h7', 'h5', 'h2', 'h4', 'a6', 'h6',
    'a5', 'c7', 'f7', 'f6', 'c7', 'd7', 'e8', 'f7', 'd7', 'b7', 'd8', 'd3', 'b7', 'b8', 'd3', 'h7',
    'b8', 'c8', 'f7', 'g6', 'c8', 'e6'
  );

  test('should say that the game is a draw', () => {
    expect(gameReading.of(drawn).said()).toBe('Stalemate. The game is a draw.');
  });

  test('should be heard after the move that gave it', () => {
    expect(gameReading.of(drawn).heard()).toBe('White queen, c8 to e6. Stalemate. The game is a draw.');
  });

  test('should turn away a press on a piece, because the game is over', () => {
    expect(gameReading.of(pressedIn(drawn, 'g6')).refusalSaid()).toBe('The game is over, so no piece can move.');
  });

  test('should name no king as in check', () => {
    expect(gameReading.of(drawn).on('g6').named()).toBe('g6, black king');
  });
});

describe('too few pieces to give checkmate', () => {
  const knightAndPawnLeft = pressedIn(
    game.start,
    'e2', 'e4', 'd7', 'd5', 'e4', 'd5', 'd8', 'd5', 'd1', 'h5', 'd5', 'a2', 'h5', 'h7', 'a2', 'b2', 'h7', 'g7',
    'h8', 'h2', 'a1', 'a7', 'h2', 'g2', 'a7', 'a8', 'b2', 'c2', 'a8', 'b8', 'g2', 'f2', 'b8', 'b7', 'f2', 'd2',
    'b7', 'c7', 'c2', 'b1', 'c7', 'e7', 'e8', 'e7', 'e1', 'd2', 'b1', 'h7', 'g7', 'g8', 'h7', 'h1', 'g8', 'f8',
    'e7', 'f8', 'f1', 'h3', 'c8', 'h3', 'g1', 'h3', 'h1', 'c1', 'd2', 'c1', 'f7', 'f5', 'c1', 'b1', 'f5', 'f4'
  );

  test('should let the game go on while a pawn is left', () => {
    expect(gameReading.of(knightAndPawnLeft).said()).toBe('White to move');
  });

  test('should end the game when a knight takes the last pawn', () => {
    expect(gameReading.of(pressedIn(knightAndPawnLeft, 'h3', 'f4')).said())
      .toBe('Neither side has the pieces to give checkmate. The game is a draw.');
  });
});
