import {Result} from '@ryandur/sand';
import {arbiter, Refusal} from '../arbiter';
import {GameStanding, Standing} from '../standing';
import {Piece, Placement} from '../../pieces';
import {Move} from '../../move';
import {placement} from '../placement';
import {Square, squares} from '../../squares';

const whiteToMove: GameStanding = {placed: placement.starting, moves: [], turn: 'white', over: false};
const blackToMove: GameStanding = {...whiteToMove, turn: 'black'};
const over: GameStanding = {...whiteToMove, over: true};

const refusalOf = <Allowed>(judged: Result<Allowed, Refusal>): Refusal | 'allowed' =>
  judged.either((): Refusal | 'allowed' => 'allowed', refusal => refusal);

describe('picking a piece up', () => {
  test('should be allowed for the side to move', () => {
    expect(arbiter.pickUp(whiteToMove, 'e2').orNull()).toBe('e2');
  });

  test('should be refused for the other side’s piece, naming its side', () => {
    expect(refusalOf(arbiter.pickUp(blackToMove, 'e2'))).toEqual({type: 'otherSidesPiece', side: 'white'});
  });

  test('should be refused once the game is over', () => {
    expect(refusalOf(arbiter.pickUp(over, 'e2'))).toEqual({type: 'gameOver'});
  });

  test('should say that the game is over before it says whose piece it is', () => {
    expect(refusalOf(arbiter.pickUp(over, 'e7'))).toEqual({type: 'gameOver'});
  });
});

describe('a proposed move', () => {
  test('should be allowed for the side to move', () => {
    expect(arbiter.judge(whiteToMove, {from: 'e2', to: 'e4'}).orNull()).toEqual({from: 'e2', to: 'e4'});
  });

  test('should be refused for the other side’s piece', () => {
    expect(refusalOf(arbiter.judge(whiteToMove, {from: 'e7', to: 'e5'})))
      .toEqual({type: 'otherSidesPiece', side: 'black'});
  });

  test('should be refused once the game is over', () => {
    expect(refusalOf(arbiter.judge(over, {from: 'e2', to: 'e4'}))).toEqual({type: 'gameOver'});
  });
});

describe('the reason for a refusal', () => {
  test('should say that a piece is White’s on Black’s move', () => {
    expect(arbiter.reasonFor({type: 'otherSidesPiece', side: 'white'}))
      .toBe('That piece is White’s, and it is Black’s move.');
  });

  test('should say that a piece is Black’s on White’s move', () => {
    expect(arbiter.reasonFor({type: 'otherSidesPiece', side: 'black'}))
      .toBe('That piece is Black’s, and it is White’s move.');
  });

  test('should say that no piece can move once the game is over', () => {
    expect(arbiter.reasonFor({type: 'gameOver'})).toBe('The game is over, so no piece can move.');
  });
});

describe('a rook’s move', () => {
  const whiteToMoveOn = (placed: Placement): GameStanding => ({placed, moves: [], turn: 'white', over: false});
  const alone = whiteToMoveOn(new Map([['a1', {side: 'white', kind: 'rook'}]]));

  test('should be allowed along an open line', () => {
    expect(arbiter.judge(alone, {from: 'a1', to: 'a8'}).orNull()).toEqual({from: 'a1', to: 'a8'});
  });

  test('should be refused past a piece in the way', () => {
    const behindItsPawn = whiteToMoveOn(new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a2', {side: 'white', kind: 'pawn'}]
    ]));

    expect(refusalOf(arbiter.judge(behindItsPawn, {from: 'a1', to: 'a8'}))).toEqual({type: 'outOfReach', kind: 'rook'});
  });

  test('should be refused off its lines', () => {
    expect(refusalOf(arbiter.judge(alone, {from: 'a1', to: 'b2'}))).toEqual({type: 'outOfReach', kind: 'rook'});
  });

  test('should be refused with how a rook moves', () => {
    expect(arbiter.reasonFor({type: 'outOfReach', kind: 'rook'})).toBe(
      'That move was turned away. A rook moves along its row or its column, and stops at the first piece in its way.'
    );
  });
});

describe('a bishop’s move', () => {
  const whiteToMoveOn = (placed: Placement): GameStanding => ({placed, moves: [], turn: 'white', over: false});
  const alone = whiteToMoveOn(new Map([['c1', {side: 'white', kind: 'bishop'}]]));

  test('should be allowed along an open diagonal', () => {
    expect(arbiter.judge(alone, {from: 'c1', to: 'h6'}).orNull()).toEqual({from: 'c1', to: 'h6'});
  });

  test('should be refused past a piece in the way', () => {
    const behindItsPawn = whiteToMoveOn(new Map([
      ['c1', {side: 'white', kind: 'bishop'}],
      ['d2', {side: 'white', kind: 'pawn'}]
    ]));

    expect(refusalOf(arbiter.judge(behindItsPawn, {from: 'c1', to: 'e3'})))
      .toEqual({type: 'outOfReach', kind: 'bishop'});
  });

  test('should be refused off its diagonals', () => {
    expect(refusalOf(arbiter.judge(alone, {from: 'c1', to: 'c4'}))).toEqual({type: 'outOfReach', kind: 'bishop'});
  });

  test('should be refused with how a bishop moves', () => {
    expect(arbiter.reasonFor({type: 'outOfReach', kind: 'bishop'})).toBe(
      'That move was turned away. A bishop moves along a diagonal, and stops at the first piece in its way.'
    );
  });
});

describe('a queen’s move', () => {
  const alone: GameStanding = {
    placed: new Map([['d1', {side: 'white', kind: 'queen'}]]),
    moves: [],
    turn: 'white',
    over: false
  };

  test('should be allowed along her row', () => {
    expect(arbiter.judge(alone, {from: 'd1', to: 'd8'}).orNull()).toEqual({from: 'd1', to: 'd8'});
  });

  test('should be allowed along her column', () => {
    expect(arbiter.judge(alone, {from: 'd1', to: 'a1'}).orNull()).toEqual({from: 'd1', to: 'a1'});
  });

  test('should be allowed along a diagonal', () => {
    expect(arbiter.judge(alone, {from: 'd1', to: 'h5'}).orNull()).toEqual({from: 'd1', to: 'h5'});
  });

  test('should be refused off her lines', () => {
    expect(refusalOf(arbiter.judge(alone, {from: 'd1', to: 'e3'}))).toEqual({type: 'outOfReach', kind: 'queen'});
  });

  test('should be refused with how a queen moves', () => {
    expect(arbiter.reasonFor({type: 'outOfReach', kind: 'queen'})).toBe('That move was turned away. '
      + 'A queen moves along a row, a column or a diagonal, and stops at the first piece in its way.');
  });
});

describe('a knight’s move', () => {
  test('should be allowed from g1 to f3 in a new game', () => {
    expect(arbiter.judge(whiteToMove, {from: 'g1', to: 'f3'}).orNull()).toEqual({from: 'g1', to: 'f3'});
  });

  test('should be refused from g1 to g3 in a new game', () => {
    expect(refusalOf(arbiter.judge(whiteToMove, {from: 'g1', to: 'g3'}))).toEqual({type: 'outOfReach', kind: 'knight'});
  });

  test('should be refused with how a knight moves', () => {
    expect(arbiter.reasonFor({type: 'outOfReach', kind: 'knight'})).toBe(
      'That move was turned away. A knight moves two squares one way and one square to the side.'
    );
  });
});

describe('a king’s move', () => {
  const alone: GameStanding = {
    placed: new Map([['e1', {side: 'white', kind: 'king'}]]),
    moves: [],
    turn: 'white',
    over: false
  };

  test('should be allowed from e1 to an empty e2', () => {
    expect(arbiter.judge(alone, {from: 'e1', to: 'e2'}).orNull()).toEqual({from: 'e1', to: 'e2'});
  });

  test('should be refused from e1 to e3', () => {
    expect(refusalOf(arbiter.judge(alone, {from: 'e1', to: 'e3'}))).toEqual({type: 'outOfReach', kind: 'king'});
  });

  test('should be refused with how a king moves', () => {
    expect(arbiter.reasonFor({type: 'outOfReach', kind: 'king'})).toBe(
      'That move was turned away. A king moves one square in any direction.'
    );
  });
});

describe('castling', () => {
  const open: GameStanding = {
    placed: new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['e1', {side: 'white', kind: 'king'}],
      ['h1', {side: 'white', kind: 'rook'}],
      ['a8', {side: 'black', kind: 'rook'}],
      ['e8', {side: 'black', kind: 'king'}],
      ['h8', {side: 'black', kind: 'rook'}]
    ]),
    moves: [],
    turn: 'white',
    over: false
  };
  const withPiece = (square: Square, piece: Piece): GameStanding =>
    ({...open, placed: new Map([...open.placed, [square, piece]])});
  const after = (...moves: readonly Move[]): GameStanding => ({...open, moves});

  test('should be allowed on the king’s side for White', () => {
    expect(arbiter.judge(open, {from: 'e1', to: 'g1'}).orNull()).toEqual({from: 'e1', to: 'g1'});
  });

  test('should be allowed on the queen’s side for White', () => {
    expect(arbiter.judge(open, {from: 'e1', to: 'c1'}).orNull()).toEqual({from: 'e1', to: 'c1'});
  });

  test('should be allowed on the king’s side for Black', () => {
    expect(arbiter.judge({...open, turn: 'black'}, {from: 'e8', to: 'g8'}).orNull()).toEqual({from: 'e8', to: 'g8'});
  });

  test('should be allowed on the queen’s side for Black', () => {
    expect(arbiter.judge({...open, turn: 'black'}, {from: 'e8', to: 'c8'}).orNull()).toEqual({from: 'e8', to: 'c8'});
  });

  test('should be refused once the king has moved, though it came back', () => {
    const kingCameBack = after({from: 'e1', to: 'e2'}, {from: 'a7', to: 'a6'}, {from: 'e2', to: 'e1'});

    expect(refusalOf(arbiter.judge(kingCameBack, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused once that rook has moved, though it came back', () => {
    const rookCameBack = after({from: 'h1', to: 'h2'}, {from: 'a7', to: 'a6'}, {from: 'h2', to: 'h1'});

    expect(refusalOf(arbiter.judge(rookCameBack, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be allowed with the rook that stayed when the other has moved', () => {
    const otherRookMoved = after({from: 'a1', to: 'a2'}, {from: 'a7', to: 'a6'}, {from: 'a2', to: 'a1'});

    expect(arbiter.judge(otherRookMoved, {from: 'e1', to: 'g1'}).orNull()).toEqual({from: 'e1', to: 'g1'});
  });

  test('should be refused with another rook standing where the first was taken', () => {
    const otherRookCame = after(
      {from: 'b7', to: 'h1'}, {from: 'd1', to: 'h1'}, {from: 'a7', to: 'a6'}
    );

    expect(refusalOf(arbiter.judge(otherRookCame, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused when the rook is gone', () => {
    const noRook: GameStanding = {...open, placed: new Map([...open.placed].filter(([square]) => square !== 'h1'))};

    expect(refusalOf(arbiter.judge(noRook, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused when a piece stands between the king and the rook', () => {
    const knightBetween = withPiece('b1', {side: 'white', kind: 'knight'});

    expect(refusalOf(arbiter.judge(knightBetween, {from: 'e1', to: 'c1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused while the king is in check', () => {
    const inCheck = withPiece('e5', {side: 'black', kind: 'rook'});

    expect(refusalOf(arbiter.judge(inCheck, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused across an attacked square', () => {
    const rookAcrossLine = withPiece('f5', {side: 'black', kind: 'rook'});

    expect(refusalOf(arbiter.judge(rookAcrossLine, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused across a square a pawn attacks', () => {
    const pawnBeside = withPiece('g2', {side: 'black', kind: 'pawn'});

    expect(refusalOf(arbiter.judge(pawnBeside, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be refused onto an attacked square', () => {
    const rookOntoLine = withPiece('g5', {side: 'black', kind: 'rook'});

    expect(refusalOf(arbiter.judge(rookOntoLine, {from: 'e1', to: 'g1'}))).toEqual({type: 'cannotCastle'});
  });

  test('should be allowed when only the rook crosses an attacked square', () => {
    const rookAcrossRooksPath = withPiece('b5', {side: 'black', kind: 'rook'});

    expect(arbiter.judge(rookAcrossRooksPath, {from: 'e1', to: 'c1'}).orNull()).toEqual({from: 'e1', to: 'c1'});
  });

  test('should not be what a king away from its starting square is told about', () => {
    const kingOnE2: GameStanding = {...open, placed: new Map([['e2', {side: 'white', kind: 'king'}]])};

    expect(refusalOf(arbiter.judge(kingOnE2, {from: 'e2', to: 'g2'}))).toEqual({type: 'outOfReach', kind: 'king'});
  });

  test('should not be what a king on the other side’s starting square is told about', () => {
    const blackKingOnE1: GameStanding =
      {...open, placed: new Map([['e1', {side: 'black', kind: 'king'}]]), turn: 'black'};

    expect(refusalOf(arbiter.judge(blackKingOnE1, {from: 'e1', to: 'g1'}))).toEqual({type: 'outOfReach', kind: 'king'});
  });

  test('should not be asked of a rook moving from e1 to g1', () => {
    const rookOnE1: GameStanding = {...open, placed: new Map([['e1', {side: 'white', kind: 'rook'}]])};

    expect(arbiter.judge(rookOnE1, {from: 'e1', to: 'g1'}).orNull()).toEqual({from: 'e1', to: 'g1'});
  });

  test('should be refused with what castling needs', () => {
    expect(arbiter.reasonFor({type: 'cannotCastle'})).toBe('That move was turned away. '
      + 'To castle, the king and that rook must not have moved, the squares between them must be empty, '
      + 'and the king must not be in check or cross an attacked square.');
  });
});

describe('a pawn’s move', () => {
  const facing = (square: Square): GameStanding => ({
    placed: new Map([['e4', {side: 'white', kind: 'pawn'}], [square, {side: 'black', kind: 'pawn'}]]),
    moves: [],
    turn: 'white',
    over: false
  });

  test('should be allowed from e2 to e4 in a new game', () => {
    expect(arbiter.judge(whiteToMove, {from: 'e2', to: 'e4'}).orNull()).toEqual({from: 'e2', to: 'e4'});
  });

  test('should be refused onto a piece straight ahead', () => {
    expect(refusalOf(arbiter.judge(facing('e5'), {from: 'e4', to: 'e5'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be allowed onto the other side’s piece on a diagonal', () => {
    expect(arbiter.judge(facing('d5'), {from: 'e4', to: 'd5'}).orNull()).toEqual({from: 'e4', to: 'd5'});
  });

  test('should be refused onto an empty diagonal', () => {
    expect(refusalOf(arbiter.judge(facing('d5'), {from: 'e4', to: 'f5'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be refused backward for White', () => {
    expect(refusalOf(arbiter.judge(facing('d5'), {from: 'e4', to: 'e3'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be refused backward for Black', () => {
    expect(refusalOf(arbiter.judge({...facing('d5'), turn: 'black'}, {from: 'd5', to: 'd6'})))
      .toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be refused with how a pawn moves', () => {
    expect(arbiter.reasonFor({type: 'outOfReach', kind: 'pawn'})).toBe('That move was turned away. '
      + 'A pawn moves forward one square, or two from its starting square, when the way is empty. '
      + 'It takes one square forward on a diagonal.');
  });
});

describe('taking in passing', () => {
  const whiteOnE5: readonly (readonly [Square, Piece])[] = [
    ['e1', {side: 'white', kind: 'king'}],
    ['e5', {side: 'white', kind: 'pawn'}],
    ['h8', {side: 'black', kind: 'king'}]
  ];
  const justPassed: GameStanding = {
    placed: new Map([...whiteOnE5, ['d5', {side: 'black', kind: 'pawn'}]]),
    moves: [{from: 'd7', to: 'd5'}],
    turn: 'white',
    over: false
  };

  test('should be allowed onto the square the pawn passed over', () => {
    expect(arbiter.judge(justPassed, {from: 'e5', to: 'd6'}).orNull()).toEqual({from: 'e5', to: 'd6'});
  });

  test('should be allowed for Black', () => {
    const whitePassed: GameStanding = {
      placed: new Map([['d4', {side: 'black', kind: 'pawn'}], ['c4', {side: 'white', kind: 'pawn'}]]),
      moves: [{from: 'c2', to: 'c4'}],
      turn: 'black',
      over: false
    };

    expect(arbiter.judge(whitePassed, {from: 'd4', to: 'c3'}).orNull()).toEqual({from: 'd4', to: 'c3'});
  });

  test('should be refused one move later', () => {
    const oneMoveLater: GameStanding =
      {...justPassed, moves: [...justPassed.moves, {from: 'e1', to: 'e2'}, {from: 'h8', to: 'h7'}]};

    expect(refusalOf(arbiter.judge(oneMoveLater, {from: 'e5', to: 'd6'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be refused when the pawn came one square at a time', () => {
    const oneStep: GameStanding = {...justPassed, moves: [{from: 'd6', to: 'd5'}]};

    expect(refusalOf(arbiter.judge(oneStep, {from: 'e5', to: 'd6'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be refused when the piece that came two squares is no pawn', () => {
    const rookPassed: GameStanding =
      {...justPassed, placed: new Map([...whiteOnE5, ['d5', {side: 'black', kind: 'rook'}]])};

    expect(refusalOf(arbiter.judge(rookPassed, {from: 'e5', to: 'd6'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should be refused to a pawn that does not stand beside it', () => {
    const tooFarBack: GameStanding =
      {...justPassed, placed: new Map([...justPassed.placed, ['c4', {side: 'white', kind: 'pawn'}]])};

    expect(refusalOf(arbiter.judge(tooFarBack, {from: 'c4', to: 'd6'}))).toEqual({type: 'outOfReach', kind: 'pawn'});
  });

  test('should not let a rook through the pawn that passed', () => {
    const rookBelow: GameStanding =
      {...justPassed, placed: new Map([...justPassed.placed, ['d1', {side: 'white', kind: 'rook'}]])};

    expect(refusalOf(arbiter.judge(rookBelow, {from: 'd1', to: 'd6'}))).toEqual({type: 'outOfReach', kind: 'rook'});
  });

  test('should be refused when losing both pawns from the row leaves the king attacked', () => {
    const onOneRow: GameStanding = {
      ...justPassed,
      placed: new Map([
        ['e1', {side: 'white', kind: 'king'}],
        ['e5', {side: 'white', kind: 'pawn'}],
        ['d5', {side: 'black', kind: 'pawn'}],
        ['e8', {side: 'black', kind: 'rook'}]
      ])
    };

    expect(refusalOf(arbiter.judge(onOneRow, {from: 'e5', to: 'd6'}))).toEqual({type: 'exposesKing'});
  });

  test('should be allowed when it takes the pawn that gives check', () => {
    const pawnGivesCheck: GameStanding = {
      ...justPassed,
      placed: new Map([
        ['c4', {side: 'white', kind: 'king'}],
        ['e5', {side: 'white', kind: 'pawn'}],
        ['d5', {side: 'black', kind: 'pawn'}]
      ])
    };

    expect(arbiter.judge(pawnGivesCheck, {from: 'e5', to: 'd6'}).orNull()).toEqual({from: 'e5', to: 'd6'});
  });

  test('should be refused when it does not end a check', () => {
    const inCheck: GameStanding =
      {...justPassed, placed: new Map([...justPassed.placed, ['a1', {side: 'black', kind: 'rook'}]])};

    expect(refusalOf(arbiter.judge(inCheck, {from: 'e5', to: 'd6'}))).toEqual({type: 'staysInCheck'});
  });
});

describe('a move while the king is in check', () => {
  const inCheck: GameStanding = {
    placed: new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['a4', {side: 'white', kind: 'rook'}],
      ['h5', {side: 'white', kind: 'bishop'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['e8', {side: 'black', kind: 'rook'}]
    ]),
    moves: [],
    turn: 'white',
    over: false
  };

  test('should be refused when it does not end the check', () => {
    expect(refusalOf(arbiter.judge(inCheck, {from: 'a2', to: 'a3'}))).toEqual({type: 'staysInCheck'});
  });

  test('should be refused when the king only steps back along the line', () => {
    const kingOnLine: GameStanding = {
      ...inCheck,
      placed: new Map([['e2', {side: 'white', kind: 'king'}], ['e8', {side: 'black', kind: 'rook'}]])
    };

    expect(refusalOf(arbiter.judge(kingOnLine, {from: 'e2', to: 'e1'}))).toEqual({type: 'staysInCheck'});
  });

  test('should be allowed when the king moves off the line', () => {
    expect(arbiter.judge(inCheck, {from: 'e1', to: 'd1'}).orNull()).toEqual({from: 'e1', to: 'd1'});
  });

  test('should be allowed when it takes the piece that gives check', () => {
    expect(arbiter.judge(inCheck, {from: 'h5', to: 'e8'}).orNull()).toEqual({from: 'h5', to: 'e8'});
  });

  test('should be allowed when it puts a piece in the way', () => {
    expect(arbiter.judge(inCheck, {from: 'a4', to: 'e4'}).orNull()).toEqual({from: 'a4', to: 'e4'});
  });

  test('should be refused for how the piece moves before it is refused for the check', () => {
    expect(refusalOf(arbiter.judge(inCheck, {from: 'a4', to: 'b5'}))).toEqual({type: 'outOfReach', kind: 'rook'});
  });

  test('should be refused with what it fails to do', () => {
    expect(arbiter.reasonFor({type: 'staysInCheck'}))
      .toBe('That move was turned away. Your king is in check, and that move does not end the check.');
  });
});

describe('a move that would leave its own king attacked', () => {
  const shielding: GameStanding = {
    placed: new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['e3', {side: 'white', kind: 'bishop'}],
      ['e8', {side: 'black', kind: 'rook'}]
    ]),
    moves: [],
    turn: 'white',
    over: false
  };

  test('should be refused when a bishop leaves the line it shields', () => {
    expect(refusalOf(arbiter.judge(shielding, {from: 'e3', to: 'd4'}))).toEqual({type: 'exposesKing'});
  });

  test('should be refused when the king steps onto an attacked square', () => {
    const kingBesideLine: GameStanding = {
      ...shielding,
      placed: new Map([['d1', {side: 'white', kind: 'king'}], ['e8', {side: 'black', kind: 'rook'}]])
    };

    expect(refusalOf(arbiter.judge(kingBesideLine, {from: 'd1', to: 'e1'}))).toEqual({type: 'exposesKing'});
  });

  test('should be refused for Black too', () => {
    const blackShielding: GameStanding = {
      placed: new Map([
        ['e8', {side: 'black', kind: 'king'}],
        ['e7', {side: 'black', kind: 'knight'}],
        ['e1', {side: 'white', kind: 'rook'}]
      ]),
      moves: [],
      turn: 'black',
      over: false
    };

    expect(refusalOf(arbiter.judge(blackShielding, {from: 'e7', to: 'c6'}))).toEqual({type: 'exposesKing'});
  });

  test('should be refused with what it would do', () => {
    expect(arbiter.reasonFor({type: 'exposesKing'}))
      .toBe('That move was turned away. It would leave your own king attacked.');
  });

  test('should never be offered', () => {
    expect(squares.inOrder.filter(to => arbiter.offers(shielding, {from: 'e3', to}))).toEqual([]);
  });
});

describe('the squares offered to a piece', () => {
  const rookAndKnight: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['a2', {side: 'white', kind: 'pawn'}],
    ['e1', {side: 'white', kind: 'knight'}]
  ]);
  const standing: GameStanding = {placed: rookAndKnight, moves: [], turn: 'white', over: false};
  const offeredTo = (from: Square, on: GameStanding): readonly Square[] =>
    squares.inOrder.filter(to => arbiter.offers(on, {from, to}));

  test('should be the ones a rook can reach', () => {
    expect(offeredTo('a1', standing)).toEqual(['b1', 'c1', 'd1']);
  });

  test('should be none when the arbiter would refuse the move', () => {
    expect(offeredTo('a1', {...standing, turn: 'black'})).toEqual([]);
  });
});

describe('whether a side has a move', () => {
  const backRank: Standing = {
    placed: new Map([
      ['g8', {side: 'black', kind: 'king'}],
      ['f7', {side: 'black', kind: 'pawn'}],
      ['g7', {side: 'black', kind: 'pawn'}],
      ['h7', {side: 'black', kind: 'pawn'}],
      ['a8', {side: 'white', kind: 'rook'}],
      ['g1', {side: 'white', kind: 'king'}]
    ]),
    moves: [],
    turn: 'black'
  };

  test('should be no when nothing ends a check on the last row', () => {
    expect(arbiter.hasMove(backRank)).toBe(false);
  });

  test('should be yes when a piece can stand in the way of the check', () => {
    const standingWithBishop: Standing = {
      ...backRank,
      placed: new Map([...backRank.placed, ['b5', {side: 'black', kind: 'bishop'}]])
    };

    expect(arbiter.hasMove(standingWithBishop)).toBe(true);
  });

  test('should be yes when the king has a square to go to', () => {
    const standingWithWayOut: Standing = {
      ...backRank,
      placed: new Map([...backRank.placed].filter(([square]) => square !== 'h7'))
    };

    expect(arbiter.hasMove(standingWithWayOut)).toBe(true);
  });

  test('should be yes when the only one is taking in passing', () => {
    const onlyEnPassant: Standing = {
      placed: new Map([
        ['a1', {side: 'white', kind: 'king'}],
        ['e5', {side: 'white', kind: 'pawn'}],
        ['e6', {side: 'black', kind: 'pawn'}],
        ['d5', {side: 'black', kind: 'pawn'}],
        ['b8', {side: 'black', kind: 'rook'}],
        ['h2', {side: 'black', kind: 'rook'}]
      ]),
      moves: [{from: 'd7', to: 'd5'}],
      turn: 'white'
    };

    expect(arbiter.hasMove(onlyEnPassant)).toBe(true);
  });

  test('should be about the side to move alone', () => {
    expect(arbiter.hasMove({...backRank, turn: 'white'})).toBe(true);
  });

  test('should be no when every square beside a king that is not in check is attacked', () => {
    const cornered: Standing = {
      placed: new Map([
        ['h8', {side: 'black', kind: 'king'}],
        ['f7', {side: 'white', kind: 'king'}],
        ['g6', {side: 'white', kind: 'queen'}]
      ]),
      moves: [],
      turn: 'black'
    };

    expect(arbiter.hasMove(cornered)).toBe(false);
  });
});
