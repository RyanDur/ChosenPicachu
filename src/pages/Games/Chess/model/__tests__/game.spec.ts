import {game, Game, Offer} from '../game';
import {Move} from '../move';
import {placement} from '../placement';
import {Square, squares} from '../squares';

const pressedIn = (played: Game, ...pressed: readonly Square[]): Game =>
  pressed.reduce((now, square) => game.reduce(now, game.pressed(square)), played);

const readyToCastle = pressedIn(game.start, 'e2', 'e4', 'e7', 'e5', 'g1', 'f3', 'b8', 'c6', 'f1', 'c4', 'f8', 'c5');

const readyOnTheQueensSide = pressedIn(
  game.start, 'e2', 'e4', 'd7', 'd5', 'a2', 'a3', 'b8', 'c6', 'b2', 'b3', 'c8', 'g4', 'f2', 'f3', 'd8', 'd6', 'h2', 'h3'
);

const standingOn = (played: Game, square: Square): string => placement.on(game.placement(played), square).named();

describe('a game of chess', () => {
  test('should start with the reader’s place on e2', () => {
    expect(game.start.place).toBe('e2');
  });

  test('should move the reader’s place to the square it is moved to', () => {
    expect(game.reduce(game.start, game.placeMoved('f2')).place).toBe('f2');
  });

  test('should stand the pieces in their starting places before any move', () => {
    expect(game.placement(game.start)).toEqual(placement.starting);
  });

  test('should start with nothing picked', () => {
    expect(game.start.picked).toBeUndefined();
  });
});

describe('a press on the board', () => {
  test('should pick up the piece on the pressed square when nothing is picked', () => {
    expect(pressedIn(game.start, 'e2').picked).toBe('e2');
  });

  test('should move the place to the pressed square', () => {
    expect(pressedIn(game.start, 'g1').place).toBe('g1');
  });

  test('should pick up nothing on an empty square', () => {
    expect(pressedIn(game.start, 'e4').picked).toBeUndefined();
  });

  test('should let go when the picked square is pressed again', () => {
    expect(pressedIn(game.start, 'e2', 'e2').picked).toBeUndefined();
  });

  test('should pick up a piece of the same side in place of the one picked', () => {
    expect(pressedIn(game.start, 'e2', 'g1').picked).toBe('g1');
  });

  test('should put the picked piece on a pressed empty square', () => {
    const played = pressedIn(game.start, 'e2', 'e4');

    expect([standingOn(played, 'e4'), standingOn(played, 'e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should let go once the piece is put down', () => {
    expect(pressedIn(game.start, 'e2', 'e4').picked).toBeUndefined();
  });

  test('should move each piece in turn as the moves were made', () => {
    const played = pressedIn(game.start, 'e2', 'e3', 'e7', 'e5', 'e3', 'e4');

    expect([standingOn(played, 'e4'), standingOn(played, 'e5'), standingOn(played, 'e3')])
      .toEqual(['e4, white pawn', 'e5, black pawn', 'e3, empty']);
  });
});

describe('the turn', () => {
  test('should be white’s at the start', () => {
    expect(game.turn(game.start)).toBe('white');
  });

  test('should pass to black once white has moved', () => {
    expect(game.turn(pressedIn(game.start, 'e2', 'e4'))).toBe('black');
  });

  test('should come back to white once black has moved', () => {
    expect(game.turn(pressedIn(game.start, 'e2', 'e4', 'e7', 'e5'))).toBe('white');
  });

  test('should keep the other side’s piece from being picked', () => {
    expect(pressedIn(game.start, 'e7').picked).toBeUndefined();
  });

  test('should still move the place to the other side’s piece when it is pressed', () => {
    expect(pressedIn(game.start, 'e7').place).toBe('e7');
  });

  test('should be said as the side to move', () => {
    expect(game.read(pressedIn(game.start, 'e2', 'e4')).said()).toBe('Black to move');
  });
});

describe('what is heard', () => {
  test('should be whose move it is before the first move', () => {
    expect(game.read(game.start).heard()).toBe('White to move');
  });

  test('should be the piece the player picked up', () => {
    expect(game.read(pressedIn(game.start, 'e2')).heard()).toBe('White pawn, e2, picked up');
  });

  test('should be white’s move and then black’s turn', () => {
    expect(game.read(pressedIn(game.start, 'e2', 'e4')).heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should be black’s move and then white’s turn', () => {
    expect(game.read(pressedIn(game.start, 'e2', 'e4', 'g8', 'f6')).heard()).toBe('Black knight, g8 to f6. White to move');
  });

  test('should be the next piece picked up, and no longer the last move', () => {
    expect(game.read(pressedIn(game.start, 'e2', 'e4', 'e7')).heard()).toBe('Black pawn, e7, picked up');
  });
});

describe('the square a piece came from', () => {
  const cameFrom = (played: Game, square: Square): Square | null => game.read(played).on(square).cameFrom().orNull();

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

  test('should still be known once the next piece is picked up', () => {
    expect(cameFrom(pressedIn(game.start, 'e2', 'e4', 'g8'), 'e4')).toBe('e2');
  });

  test('should still be nowhere when a piece is picked up in a game come back to', () => {
    expect(cameFrom(pressedIn({...game.start, moves: [{from: 'e2', to: 'e4'}]}, 'g8'), 'e4')).toBeNull();
  });
});

describe('taking in passing', () => {
  const takenInPassing = pressedIn(game.start, 'e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'e5', 'd6');

  test('should stand the pawn behind the one it took, and take that one off the board', () => {
    expect((['d5', 'd6', 'e5'] as const).map(square => standingOn(takenInPassing, square)))
      .toEqual(['d5, empty', 'd6, white pawn', 'e5, empty']);
  });

  test('should not happen to a piece beside a pawn that takes on a diagonal', () => {
    const played = pressedIn(game.start, 'd2', 'd4', 'd7', 'd5', 'e2', 'e4', 'a7', 'a6', 'e4', 'd5');

    expect(standingOn(played, 'd4')).toBe('d4, white pawn');
  });

  test('should be offered as a take, though the square is empty', () => {
    const pickedUp = pressedIn(game.start, 'e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'e5');

    expect(game.read(pickedUp).on('d6').named()).toBe('d6, empty, your piece can take here');
  });

  test('should leave the square straight ahead offered as a move', () => {
    const pickedUp = pressedIn(game.start, 'e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'e5');

    expect(game.read(pickedUp).on('e6').named()).toBe('e6, empty, your piece can move here');
  });

  test('should be heard as taking a pawn in passing', () => {
    expect(game.read(takenInPassing).heard()).toBe('White pawn, e5 to d6, taking a pawn in passing. Black to move');
  });
});

describe('castling', () => {
  test('should stand the king and the rook beside each other on the king’s side', () => {
    const played = pressedIn(readyToCastle, 'e1', 'g1');

    expect((['e1', 'f1', 'g1', 'h1'] as const).map(square => standingOn(played, square)))
      .toEqual(['e1, empty', 'f1, white rook', 'g1, white king', 'h1, empty']);
  });

  test('should stand the king and the rook beside each other on the queen’s side', () => {
    const played = pressedIn(readyOnTheQueensSide, 'e8', 'c8');

    expect((['a8', 'c8', 'd8', 'e8'] as const).map(square => standingOn(played, square)))
      .toEqual(['a8, empty', 'c8, black king', 'd8, black rook', 'e8, empty']);
  });

  test('should be heard as castling on the king’s side', () => {
    expect(game.read(pressedIn(readyToCastle, 'e1', 'g1')).heard())
      .toBe('White castles on the king’s side. Black to move');
  });

  test('should be heard as castling on the queen’s side', () => {
    expect(game.read(pressedIn(readyOnTheQueensSide, 'e8', 'c8')).heard())
      .toBe('Black castles on the queen’s side. White to move');
  });

  test('should be offered to a king that can castle', () => {
    expect(game.read(pressedIn(readyToCastle, 'e1')).on('g1').offer()).toBe('canMove');
  });
});

describe('taking a piece', () => {
  const taken = pressedIn(game.start, 'e2', 'e4', 'd7', 'd5', 'e4', 'd5');

  test('should stand the picked piece on the square of the piece it takes', () => {
    expect(standingOn(taken, 'd5')).toBe('d5, white pawn');
  });

  test('should leave one piece fewer on the board', () => {
    expect(game.placement(taken).size).toBe(placement.starting.size - 1);
  });

  test('should let go of the piece that took', () => {
    expect(taken.picked).toBeUndefined();
  });

  test('should pass the turn', () => {
    expect(game.turn(taken)).toBe('black');
  });

  test('should be heard with what was taken', () => {
    expect(game.read(taken).heard()).toBe('White pawn, e4 to d5, taking a pawn. Black to move');
  });

  test('should be heard with the kind of piece that stood there, not the kind that took it', () => {
    const bishopTakes = pressedIn(game.start, 'e2', 'e4', 'b8', 'c6', 'f1', 'b5', 'a7', 'a6', 'b5', 'c6');

    expect(game.read(bishopTakes).heard()).toBe('White bishop, b5 to c6, taking a knight. Black to move');
  });
});

describe('resigning', () => {
  const whitePawnOut = pressedIn(game.start, 'e2', 'e4');
  const blackResigned = game.reduce(whitePawnOut, game.resigned(whitePawnOut));

  test('should end the game', () => {
    expect(game.read(blackResigned).hasEnded()).toBe(true);
  });

  test('should say that Black resigned and White wins on Black’s move', () => {
    expect(game.read(blackResigned).said()).toBe('Black resigned. White wins.');
  });

  test('should say that White resigned and Black wins on White’s move', () => {
    expect(game.read(game.reduce(game.start, game.resigned(game.start))).said()).toBe('White resigned. Black wins.');
  });

  test('should be heard alone, without the last move', () => {
    expect(game.read(blackResigned).heard()).toBe('Black resigned. White wins.');
  });

  test('should leave neither side to move', () => {
    expect([game.read(blackResigned).isToMove('white'), game.read(blackResigned).isToMove('black')])
      .toEqual([false, false]);
  });

  test('should leave the pieces where they stood', () => {
    expect(game.placement(blackResigned)).toEqual(game.placement(whitePawnOut));
  });

  test('should let go of a picked piece', () => {
    const holding = pressedIn(whitePawnOut, 'd7');

    expect(game.reduce(holding, game.resigned(holding)).picked).toBeUndefined();
  });
});

describe('agreeing a draw', () => {
  const drawn = game.reduce(pressedIn(game.start, 'e2', 'e4'), game.drawAgreed());

  test('should end the game', () => {
    expect(game.read(drawn).hasEnded()).toBe(true);
  });

  test('should say that the players agreed it', () => {
    expect(game.read(drawn).said()).toBe('The players agreed a draw.');
  });
});

describe('a game that has ended', () => {
  const drawn = game.reduce(pressedIn(game.start, 'e2', 'e4'), game.drawAgreed());

  test('should pick nothing up', () => {
    expect(pressedIn(drawn, 'd7').picked).toBeUndefined();
  });

  test('should put the reader’s place on a pressed square', () => {
    expect(pressedIn(drawn, 'd7').place).toBe('d7');
  });

  test('should stay ended when the player lets go', () => {
    expect(game.read(game.reduce(drawn, game.letGo())).hasEnded()).toBe(true);
  });
});

describe('letting go', () => {
  test('should drop the pick', () => {
    expect(game.reduce(pressedIn(game.start, 'e2'), game.letGo()).picked).toBeUndefined();
  });

  test('should leave the board as it was', () => {
    expect(game.placement(game.reduce(pressedIn(game.start, 'e2'), game.letGo()))).toEqual(placement.starting);
  });

  test('should give back the very same game when nothing is held', () => {
    const moved = pressedIn(game.start, 'e2', 'e4');

    expect(game.reduce(moved, game.letGo())).toBe(moved);
  });
});

describe('a press that is turned away', () => {
  const reason = 'That piece is Black’s, and it is White’s move.';
  const turnedAway = pressedIn(game.start, 'e7');

  test('should give its reason', () => {
    expect(game.reason(turnedAway)).toBe(reason);
  });

  test('should be heard as what was pressed and then its reason', () => {
    expect(game.read(turnedAway).heard()).toBe('Black pawn, e7. That piece is Black’s, and it is White’s move.');
  });

  test('should be heard again when another piece is turned away for the same reason', () => {
    expect(game.read(pressedIn(turnedAway, 'd7')).heard())
      .toBe('Black pawn, d7. That piece is Black’s, and it is White’s move.');
  });

  test('should leave the turn said as it was', () => {
    expect(game.read(turnedAway).said()).toBe('White to move');
  });

  test('should put the reader’s place on the pressed square', () => {
    expect(turnedAway.place).toBe('e7');
  });

  test('should leave the board as it was', () => {
    expect(game.placement(turnedAway)).toEqual(placement.starting);
  });

  test('should keep its reason while the reader moves about', () => {
    expect(game.reason(game.reduce(turnedAway, game.placeMoved('e6')))).toBe(reason);
  });

  test('should keep its reason when an empty square is pressed with nothing picked', () => {
    expect(game.reason(pressedIn(turnedAway, 'e4'))).toBe(reason);
  });

  test('should have no reason left once a piece is picked up', () => {
    expect(game.reason(pressedIn(turnedAway, 'e2'))).toBe('');
  });

  test('should give way to the piece picked up next', () => {
    expect(game.read(pressedIn(turnedAway, 'e2')).heard()).toBe('White pawn, e2, picked up');
  });

  test('should give way to a pick without bringing the last move back', () => {
    expect(game.read(pressedIn(game.start, 'e2', 'e4', 'd2', 'd7')).heard()).toBe('Black pawn, d7, picked up');
  });

  test('should have no reason left once the player lets go', () => {
    expect(game.reason(game.reduce(turnedAway, game.letGo()))).toBe('');
  });

  test('should have no reason left once the game ends', () => {
    expect(game.reason(game.reduce(turnedAway, game.drawAgreed()))).toBe('');
  });

  test('should give way to the next move', () => {
    expect(game.read(pressedIn(turnedAway, 'e2', 'e4')).heard()).toBe('White pawn, e2 to e4. Black to move');
  });
});

describe('a press once the game has ended', () => {
  const drawn = game.reduce(game.start, game.drawAgreed());

  test('should be turned away on a piece because the game is over', () => {
    expect(game.reason(pressedIn(drawn, 'e2'))).toBe('The game is over, so no piece can move.');
  });

  test('should be turned away on an empty square too', () => {
    expect(game.reason(pressedIn(drawn, 'e4'))).toBe('The game is over, so no piece can move.');
  });

  test('should be heard as the square alone and then the reason when the square is empty', () => {
    expect(game.read(pressedIn(drawn, 'e4')).heard()).toBe('e4. The game is over, so no piece can move.');
  });

  test('should leave the result said', () => {
    expect(game.read(pressedIn(drawn, 'e2')).said()).toBe('The players agreed a draw.');
  });
});

describe('a move that is turned away', () => {
  const turnedAway = pressedIn(game.start, 'a1', 'a3');

  test('should leave the board as it was', () => {
    expect(game.placement(turnedAway)).toEqual(placement.starting);
  });

  test('should keep the piece picked', () => {
    expect(turnedAway.picked).toBe('a1');
  });

  test('should give how the piece moves as its reason', () => {
    expect(game.reason(turnedAway)).toBe(
      'That move was turned away. A rook moves along its row or its column, and stops at the first piece in its way.'
    );
  });

  test('should leave the turn where it was', () => {
    expect(game.turn(turnedAway)).toBe('white');
  });
});

describe('the marks on the board', () => {
  const rookOpened = pressedIn(game.start, 'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'e7', 'e5');
  const rookPicked = pressedIn(rookOpened, 'a1');
  const offered = (played: Game, offer: Offer): readonly Square[] =>
    squares.inOrder.filter(square => game.read(played).on(square).offer() === offer);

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
    expect(game.read(rookPicked).on('a4').named()).toBe('a4, empty, your piece can move here');
  });

  test('should say in a piece’s name that it can be taken', () => {
    expect(game.read(rookPicked).on('a7').named()).toBe('a7, black pawn, your piece can take here');
  });

  test('should be on no square while nothing is picked', () => {
    expect(offered(rookOpened, 'none')).toEqual(squares.inOrder);
  });

  test('should be gone once the piece is let go', () => {
    expect(offered(game.reduce(rookPicked, game.letGo()), 'none')).toEqual(squares.inOrder);
  });

  test('should be gone once the piece is put down', () => {
    expect(offered(pressedIn(rookPicked, 'a7'), 'none')).toEqual(squares.inOrder);
  });

  test('should stay while a refused move leaves the piece in hand', () => {
    expect(offered(pressedIn(rookPicked, 'c3'), 'canTake')).toEqual(['a7']);
  });
});

describe('what is heard of the piece in hand', () => {
  const holding = pressedIn(game.start, 'e2');

  test('should be the new piece alone when the player changes their mind', () => {
    expect(game.read(pressedIn(holding, 'g1')).heard()).toBe('White knight, g1, picked up');
  });

  test('should be that it was let go with Escape', () => {
    expect(game.read(game.reduce(holding, game.letGo())).heard()).toBe('White pawn, e2, let go');
  });

  test('should be that it was let go when its own square is pressed again', () => {
    expect(game.read(pressedIn(holding, 'e2')).heard()).toBe('White pawn, e2, let go');
  });

  test('should be that it was let go after a move was turned away', () => {
    expect(game.read(game.reduce(pressedIn(game.start, 'a1', 'a3'), game.letGo())).heard()).toBe('White rook, a1, let go');
  });

  test('should not change when Escape is pressed with nothing held', () => {
    const moved = pressedIn(holding, 'e4');

    expect(game.read(game.reduce(moved, game.letGo())).heard()).toBe(game.read(moved).heard());
  });
});

describe('a check', () => {
  const inCheck = pressedIn(game.start, 'e2', 'e4', 'f7', 'f6', 'd1', 'h5');
  const reason = 'That move was turned away. Your king is in check, and that move does not end the check.';

  test('should be said before whose move it is', () => {
    expect(game.read(inCheck).said()).toBe('Check. Black to move');
  });

  test('should be heard after the move that gave it', () => {
    expect(game.read(inCheck).heard()).toBe('White queen, d1 to h5. Check. Black to move');
  });

  test('should be in the name of the king’s square', () => {
    expect(game.read(inCheck).on('e8').named()).toBe('e8, black king, in check');
  });

  test('should come after the pick in the name of the king’s square', () => {
    expect(game.read(pressedIn(inCheck, 'e8')).on('e8').named()).toBe('e8, black king, picked up, in check');
  });

  test('should show on the king’s square and no other', () => {
    expect(squares.inOrder.filter(square => game.read(inCheck).on(square).isInCheck())).toEqual(['e8']);
  });

  test('should keep the piece in hand when a move does not end it', () => {
    const turnedAway = pressedIn(inCheck, 'a7', 'a6');

    expect([turnedAway.picked, game.reason(turnedAway)]).toEqual(['a7', reason]);
  });

  test('should be over once a piece is put in the way', () => {
    const blocked = pressedIn(inCheck, 'g7', 'g6');

    expect([game.read(blocked).said(), game.read(blocked).on('e8').named()])
      .toEqual(['White to move', 'e8, black king']);
  });

  test('should give way to the result when the player in check resigns', () => {
    expect(game.read(game.reduce(inCheck, game.resigned(inCheck))).said()).toBe('Black resigned. White wins.');
  });
});

describe('a checkmate', () => {
  const blackWon = pressedIn(game.start, 'f2', 'f3', 'e7', 'e5', 'g2', 'g4', 'd8', 'h4');
  const whiteWon = pressedIn(
    game.start, 'e2', 'e4', 'e7', 'e5', 'f1', 'c4', 'b8', 'c6', 'd1', 'h5', 'g8', 'f6', 'h5', 'f7'
  );

  test('should say that Black wins when White has no move left', () => {
    expect(game.read(blackWon).said()).toBe('Checkmate. Black wins.');
  });

  test('should say that White wins when Black has no move left', () => {
    expect(game.read(whiteWon).said()).toBe('Checkmate. White wins.');
  });

  test('should be heard after the move that gave it', () => {
    expect(game.read(blackWon).heard()).toBe('Black queen, d8 to h4. Checkmate. Black wins.');
  });

  test('should leave neither side to move', () => {
    expect([game.read(blackWon).isToMove('white'), game.read(blackWon).isToMove('black')]).toEqual([false, false]);
  });

  test('should turn away a press on a piece, because the game is over', () => {
    expect(game.reason(pressedIn(blackWon, 'a2'))).toBe('The game is over, so no piece can move.');
  });

  test('should keep the king named as in check', () => {
    expect(game.read(blackWon).on('e1').named()).toBe('e1, white king, in check');
  });
});

describe('a stalemate', () => {
  const drawn = pressedIn(
    game.start, 'e2', 'e3', 'a7', 'a5', 'd1', 'h5', 'a8', 'a6', 'h5', 'a5', 'h7', 'h5', 'h2', 'h4', 'a6', 'h6',
    'a5', 'c7', 'f7', 'f6', 'c7', 'd7', 'e8', 'f7', 'd7', 'b7', 'd8', 'd3', 'b7', 'b8', 'd3', 'h7',
    'b8', 'c8', 'f7', 'g6', 'c8', 'e6'
  );

  test('should say that the game is a draw', () => {
    expect(game.read(drawn).said()).toBe('Stalemate. The game is a draw.');
  });

  test('should be heard after the move that gave it', () => {
    expect(game.read(drawn).heard()).toBe('White queen, c8 to e6. Stalemate. The game is a draw.');
  });

  test('should turn away a press on a piece, because the game is over', () => {
    expect(game.reason(pressedIn(drawn, 'g6'))).toBe('The game is over, so no piece can move.');
  });

  test('should name no king as in check', () => {
    expect(game.read(drawn).on('g6').named()).toBe('g6, black king');
  });
});

describe('too few pieces to give checkmate', () => {
  const aKnightAndAPawnLeft = pressedIn(
    game.start,
    'e2', 'e4', 'd7', 'd5', 'e4', 'd5', 'd8', 'd5', 'd1', 'h5', 'd5', 'a2', 'h5', 'h7', 'a2', 'b2', 'h7', 'g7',
    'h8', 'h2', 'a1', 'a7', 'h2', 'g2', 'a7', 'a8', 'b2', 'c2', 'a8', 'b8', 'g2', 'f2', 'b8', 'b7', 'f2', 'd2',
    'b7', 'c7', 'c2', 'b1', 'c7', 'e7', 'e8', 'e7', 'e1', 'd2', 'b1', 'h7', 'g7', 'g8', 'h7', 'h1', 'g8', 'f8',
    'e7', 'f8', 'f1', 'h3', 'c8', 'h3', 'g1', 'h3', 'h1', 'c1', 'd2', 'c1', 'f7', 'f5', 'c1', 'b1', 'f5', 'f4'
  );

  test('should let the game go on while a pawn is left', () => {
    expect(game.read(aKnightAndAPawnLeft).said()).toBe('White to move');
  });

  test('should end the game when a knight takes the last pawn', () => {
    expect(game.read(pressedIn(aKnightAndAPawnLeft, 'h3', 'f4')).said())
      .toBe('Neither side has the pieces to give checkmate. The game is a draw.');
  });
});

describe('fifty moves each without a capture or a pawn move', () => {
  const whiteKnight: readonly Square[] = ['b1', 'a3', 'c4', 'b6', 'a4', 'c3'];
  const blackKnight: readonly Square[] = ['g8', 'h6', 'g4', 'e5', 'g6', 'f4', 'h5', 'f6'];

  const nextOn = (round: readonly Square[], at: number): readonly Square[] =>
    [round[at % round.length], round[(at + 1) % round.length]];

  const knightsMoved = (played: Game, times: number): Game => pressedIn(
    played, ...Array.from({length: times}, (_, at) => [...nextOn(whiteKnight, at), ...nextOn(blackKnight, at)]).flat()
  );

  const blackToMakeTheFiftieth = pressedIn(knightsMoved(game.start, 49), ...nextOn(whiteKnight, 49));
  const fifty = 'Fifty moves have passed without a capture or a pawn move. The game is a draw.';

  test('should let the game go on before Black makes the fiftieth', () => {
    expect(game.read(blackToMakeTheFiftieth).said()).toBe('Black to move');
  });

  test('should end the game when Black makes the fiftieth', () => {
    expect(game.read(pressedIn(blackToMakeTheFiftieth, ...nextOn(blackKnight, 49))).said()).toBe(fifty);
  });

  test('should start the count again when a pawn moves', () => {
    const aPawnMoved = pressedIn(blackToMakeTheFiftieth, 'a7', 'a6');

    expect(game.read(aPawnMoved).said()).toBe('White to move');
    expect(game.read(pressedIn(aPawnMoved, 'c4', 'b6')).said()).toBe('Black to move');
  });

  test('should start the count again when a piece is taken', () => {
    const blackThenWhite = Array.from(
      {length: 47}, (_, at) => [...nextOn(blackKnight, at), ...nextOn(whiteKnight, at)]
    );
    const whiteToMakeTheFiftieth = pressedIn(
      game.start, 'h2', 'h3', ...blackThenWhite.flat(),
      ...nextOn(blackKnight, 47), 'c3', 'd5', ...nextOn(blackKnight, 48), 'd5', 'b6', ...nextOn(blackKnight, 49)
    );

    expect(game.read(pressedIn(whiteToMakeTheFiftieth, 'b6', 'c4')).said()).toBe(fifty);
    expect(game.read(pressedIn(whiteToMakeTheFiftieth, 'b6', 'd7')).said()).toBe('Black to move');
  });

  test('should count from the last pawn move, not from the first move', () => {
    const afterAPawnEach = pressedIn(game.start, 'h2', 'h3', 'a7', 'a6');

    expect(game.read(knightsMoved(afterAPawnEach, 49)).said()).toBe('White to move');
    expect(game.read(knightsMoved(afterAPawnEach, 50)).said()).toBe(fifty);
  });
});

describe('a position that comes up again', () => {
  const knightsOutAndBack: readonly Square[] = ['g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8'];
  const twice = pressedIn(game.start, ...knightsOutAndBack);
  const oneMoveAway = pressedIn(twice, 'g1', 'f3', 'g8', 'f6', 'f3', 'g1');
  const threeTimes = pressedIn(twice, ...knightsOutAndBack);
  const fourTimes = pressedIn(threeTimes, ...knightsOutAndBack);
  const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';

  test('should offer no claim the second time', () => {
    expect(game.read(twice).canClaimADraw()).toBe(false);
    expect(game.read(twice).claimSaid()).toBe('');
  });

  test('should let either player claim a draw the third time', () => {
    expect(game.read(threeTimes).canClaimADraw()).toBe(true);
    expect(game.read(threeTimes).claimSaid()).toBe(claim);
  });

  test('should keep the game going the third time when nobody claims', () => {
    expect(game.read(threeTimes).said()).toBe('White to move');
  });

  test('should be heard after the move that brought it up', () => {
    expect(game.read(threeTimes).heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should say the claim came with the details hidden when the move was played so', () => {
    const played = game.reduce(pressedIn(oneMoveAway, 'f6'), game.pressed('g8', {detailsHidden: true}));

    expect(game.read(played).claimCameWithDetailsHidden()).toBe(true);
  });

  test('should say the claim came with the details hidden when another tab played it', () => {
    const played = game.reduce(oneMoveAway, game.playedElsewhere({moves: threeTimes.moves}, {detailsHidden: true}));

    expect(game.read(played).claimCameWithDetailsHidden()).toBe(true);
  });

  test('should not say so when the move was played with the details shown', () => {
    expect(game.read(threeTimes).claimCameWithDetailsHidden()).toBe(false);
  });

  test('should not say so of a move that brought no claim', () => {
    const played = game.reduce(pressedIn(game.start, 'e2'), game.pressed('e4', {detailsHidden: true}));

    expect(game.read(played).claimCameWithDetailsHidden()).toBe(false);
  });

  test('should still offer the claim the fourth time', () => {
    expect(game.read(fourTimes).canClaimADraw()).toBe(true);
  });

  test('should offer no claim once a new position comes up', () => {
    expect(game.read(pressedIn(threeTimes, 'e2', 'e4')).canClaimADraw()).toBe(false);
  });

  test('should end the game when a draw is claimed', () => {
    const claimed = game.read(game.reduce(threeTimes, game.drawClaimed()));

    expect(claimed.said()).toBe('The same position came up three times, and a draw was claimed.');
    expect(claimed.heard()).toBe('The same position came up three times, and a draw was claimed.');
    expect(claimed.canClaimADraw()).toBe(false);
  });

  test('should play on when a draw is claimed before the third time', () => {
    expect(game.read(game.reduce(twice, game.drawClaimed())).said()).toBe('White to move');
  });

  test('should keep the result of a game that is over when a draw is claimed', () => {
    const resigned = game.reduce(threeTimes, game.resigned(threeTimes));

    expect(game.read(game.reduce(resigned, game.drawClaimed())).said()).toBe('White resigned. Black wins.');
  });

  test('should open a kept game that ended in a claimed draw with that ending', () => {
    const kept = game.comeBackTo({moves: threeTimes.moves, ending: {type: 'drawClaimed'}});

    expect(game.read(kept).said()).toBe('The same position came up three times, and a draw was claimed.');
  });

  test('should end the game by itself the fifth time', () => {
    const fiveTimes = game.read(pressedIn(fourTimes, ...knightsOutAndBack));

    expect(fiveTimes.said()).toBe('The same position has come up five times. The game is a draw.');
    expect(fiveTimes.canClaimADraw()).toBe(false);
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
    expect(standingOn(game.reduce(reached, game.became('queen')), 'b8')).toBe('b8, white queen');
  });

  test('should pass the turn once a piece is chosen', () => {
    expect(game.turn(game.reduce(reached, game.became('queen')))).toBe('black');
  });

  test('should become a piece of its own side on Black’s last row', () => {
    const blackReached = pressedIn(game.start,
      'a2', 'a3', 'b7', 'b5', 'h2', 'h3', 'b5', 'b4', 'b1', 'c3', 'b4', 'a3', 'h3', 'h4', 'a3', 'b2', 'h4', 'h5',
      'b2', 'b1');

    expect(standingOn(game.reduce(blackReached, game.became('rook')), 'b1')).toBe('b1, black rook');
  });

  test('should be heard as the pawn that moved and what it became', () => {
    expect(game.read(game.reduce(reached, game.became('knight'))).heard())
      .toBe('White pawn, b7 to b8, becoming a knight. Black to move');
  });

  test('should be heard with what it took and then what it became', () => {
    expect(game.read(game.reduce(pressedIn(oneStepAway, 'b7', 'a8'), game.became('queen'))).heard())
      .toBe('White pawn, b7 to a8, taking a rook, becoming a queen. Black to move');
  });

  test('should stay where it was when the move is taken back', () => {
    expect(game.placement(game.reduce(reached, game.letGo()))).toEqual(game.placement(oneStepAway));
  });

  test('should be let go when the move is taken back', () => {
    expect(game.reduce(reached, game.letGo()).picked).toBeUndefined();
  });

  test('should become nothing once the move is taken back', () => {
    const takenBack = game.reduce(reached, game.letGo());

    expect(game.reduce(takenBack, game.became('queen'))).toBe(takenBack);
  });

  test('should find its choice on each square of the last row it can move to', () => {
    const picked = game.read(pressedIn(oneStepAway, 'b7'));

    expect(squares.inOrder.filter(square => picked.on(square).promotes())).toEqual(['a8', 'b8']);
  });

  test('should be the only kind of piece with a choice there', () => {
    const rookCanTake = game.read(pressedIn(oneStepAway, 'a1')).on('a8');

    expect([rookCanTake.offer(), rookCanTake.promotes()]).toEqual(['canTake', false]);
  });

  test('should stop asking what the pawn becomes when another tab moves', () => {
    const chosenElsewhere: readonly Move[] = [...reached.moves, {from: 'b7', to: 'b8', becomes: 'rook'}];

    expect(game.reduce(reached, game.playedElsewhere({moves: chosenElsewhere})).promoting).toBeUndefined();
  });
});

describe('a game whose moves come from elsewhere', () => {
  const kingsPawns: readonly Move[] = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}];
  const elsewhere = (played: Game): Game => game.reduce(played, game.playedElsewhere({moves: kingsPawns}));

  test('should stand as it was left when it is come back to', () => {
    expect(game.read(game.comeBackTo({moves: kingsPawns})).on('e5').named()).toBe('e5, black pawn');
  });

  test('should not say the last move again when it is come back to', () => {
    expect(game.read(game.comeBackTo({moves: kingsPawns})).heard()).toBe('White to move');
  });

  test('should say a move made in another tab', () => {
    expect(game.read(elsewhere(pressedIn(game.start, 'e2', 'e4'))).heard())
      .toBe('Black pawn, e7 to e5. White to move');
  });

  test('should let go of a picked piece when another tab moves', () => {
    expect(elsewhere(pressedIn(game.start, 'e2', 'e4', 'g8')).picked).toBeUndefined();
  });

  test('should leave the player on their own square when another tab moves', () => {
    expect(elsewhere(pressedIn(game.start, 'e2', 'e4', 'g8')).place).toBe('g8');
  });

  test('should not slide a move made in another tab', () => {
    expect(game.read(elsewhere(pressedIn(game.start, 'e2', 'e4'))).on('e5').cameFrom().orNull()).toBeNull();
  });

  test('should say how the players ended it in another tab', () => {
    const resigned = game.playedElsewhere({moves: kingsPawns, ending: {type: 'resigned', side: 'white'}});

    expect(game.read(game.reduce(game.start, resigned)).heard()).toBe('White resigned. Black wins.');
  });
});

describe('going back through a finished game', () => {
  const resigned = (played: Game): Game => game.reduce(played, game.resigned(played));
  const finished = resigned(pressedIn(game.start, 'e2', 'e4', 'f7', 'f6', 'd1', 'h5', 'g7', 'g6'));

  test('should stand the pieces as they stood after the move shown', () => {
    const afterTwoMoves = game.read(finished, {upTo: 2, steppedForward: false});

    expect((['e4', 'f6', 'd1', 'h5'] as const).map(square => afterTwoMoves.on(square).named()))
      .toEqual(['e4, white pawn', 'f6, black pawn', 'd1, white queen', 'h5, empty']);
  });

  test('should show the starting position before the first move', () => {
    expect(game.read(finished, {upTo: 0, steppedForward: false}).on('e2').named()).toBe('e2, white pawn');
  });

  test('should still say how the game ended', () => {
    expect(game.read(finished, {upTo: 2, steppedForward: false}).said()).toBe('White resigned. Black wins.');
  });

  test('should mark the king that was in check at the move shown', () => {
    expect(game.read(finished, {upTo: 3, steppedForward: false}).on('e8').isInCheck()).toBe(true);
  });

  test('should not mark a king once the move shown is after its check', () => {
    expect(game.read(finished, {upTo: 4, steppedForward: false}).on('e8').isInCheck()).toBe(false);
  });

  test('should slide the move shown on a step forward', () => {
    expect(game.read(finished, {upTo: 3, steppedForward: true}).on('h5').cameFrom().orNull()).toBe('d1');
  });

  test('should slide nothing on any other step', () => {
    expect(game.read(finished, {upTo: 3, steppedForward: false}).on('h5').cameFrom().orNull()).toBeNull();
  });

  test('should not slide the last move again when it is gone back to', () => {
    expect(game.read(finished, {upTo: 4, steppedForward: false}).on('g6').cameFrom().orNull()).toBeNull();
  });

  test('should name the piece the players see when they press one', () => {
    const pressedWhileBack = pressedIn(finished, 'd1');

    expect(game.read(pressedWhileBack, {upTo: 2, steppedForward: false}).heard())
      .toBe('White queen, d1. The game is over, so no piece can move.');
  });
});
