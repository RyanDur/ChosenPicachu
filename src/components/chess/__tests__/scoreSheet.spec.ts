import {arbiter} from '../rules';
import {pieces, Placement} from '../pieces';
import {Move} from '../move';
import {scoreSheet} from '../scoreSheet';
import {squares} from '../squares';

const twoMoves: readonly Move[] = [{from: 'g1', to: 'f3'}, {from: 'e7', to: 'e5'}];

describe('the rows of the score sheet', () => {
  const rowsWritten = (moves: readonly Move[]) => scoreSheet.of(moves).rows
    .map(({moveNumber, white, whenBlackMoved}) => ({moveNumber, white, black: whenBlackMoved(move => move)}));

  test('should be none before the first move', () => {
    expect(rowsWritten([])).toEqual([]);
  });

  test('should hold White’s move alone until Black has moved', () => {
    expect(rowsWritten([{from: 'e2', to: 'e4'}])).toEqual([{
      moveNumber: '1.',
      white: {notation: 'e4', words: 'pawn to e4', formal: 'Pawn to King four'},
      black: null
    }]);
  });

  test('should hold White’s move and Black’s side by side', () => {
    expect(rowsWritten(twoMoves)).toEqual([{
      moveNumber: '1.',
      white: {notation: 'Nf3', words: 'knight to f3', formal: 'Knight to King’s Bishop three'},
      black: {notation: 'e5', words: 'pawn to e5', formal: 'Pawn to King four'}
    }]);
  });

  test('should write each move from where the pieces stood before it', () => {
    expect(rowsWritten([...twoMoves, {from: 'f3', to: 'e5'}])[1])
      .toEqual({
        moveNumber: '2.',
        white: {notation: 'Nxe5', words: 'knight on f3 takes on e5', formal: 'Knight takes Pawn'},
        black: null
      });
  });
});

describe('a pawn’s move to the last row', () => {
  const placed: Placement = new Map([['b7', {side: 'white', kind: 'pawn'}], ['c8', {side: 'black', kind: 'rook'}]]);

  test('should end with an equals sign and the letter of the piece it became', () => {
    expect(scoreSheet.written(placed, {from: 'b7', to: 'b8', becomes: 'queen'}).notation).toBe('b8=Q');
  });

  test('should say in words what it became', () => {
    expect(scoreSheet.written(placed, {from: 'b7', to: 'b8', becomes: 'knight'}).words)
      .toBe('pawn to b8, becoming a knight');
  });

  test('should name what it became after what it took', () => {
    expect(scoreSheet.written(placed, {from: 'b7', to: 'c8', becomes: 'rook'}).notation).toBe('bxc8=R');
  });

  test('should name what it became before the check it gives', () => {
    const placementWithKing: Placement = new Map([['b7', {side: 'white', kind: 'pawn'}], ['e8', {side: 'black', kind: 'king'}]]);

    expect(scoreSheet.written(placementWithKing, {from: 'b7', to: 'b8', becomes: 'queen'}))
      .toEqual({
        notation: 'b8=Q+',
        words: 'pawn to b8, becoming a queen, check',
        formal: 'Pawn to Queen’s Knight eight, becoming a Queen, check'
      });
  });
});

describe('taking in passing', () => {
  const placed: Placement = new Map([['e5', {side: 'white', kind: 'pawn'}], ['d5', {side: 'black', kind: 'pawn'}]]);

  test('should be written as any other take', () => {
    expect(scoreSheet.written(placed, {from: 'e5', to: 'd6'}).notation).toBe('exd6');
  });

  test('should say in words that it was in passing', () => {
    expect(scoreSheet.written(placed, {from: 'e5', to: 'd6'}).words).toBe('pawn on e5 takes on d6 in passing');
  });

  test('should keep a move from being checkmate when it is the only answer', () => {
    const cornered: Placement = new Map([
      ['c4', {side: 'white', kind: 'king'}], ['e5', {side: 'white', kind: 'pawn'}],
      ['d7', {side: 'black', kind: 'pawn'}], ['e6', {side: 'black', kind: 'pawn'}],
      ['b1', {side: 'black', kind: 'rook'}], ['h3', {side: 'black', kind: 'rook'}],
      ['b6', {side: 'black', kind: 'bishop'}]
    ]);

    expect(scoreSheet.written(cornered, {from: 'd7', to: 'd5'}).notation).toBe('d5+');
  });
});

describe('castling', () => {
  const placed: Placement = new Map([
    ['e1', {side: 'white', kind: 'king'}], ['h1', {side: 'white', kind: 'rook'}], ['a1', {side: 'white', kind: 'rook'}]
  ]);

  test('should be two Os on the king’s side', () => {
    expect(scoreSheet.written(placed, {from: 'e1', to: 'g1'}).notation).toBe('O-O');
  });

  test('should be three Os on the queen’s side', () => {
    expect(scoreSheet.written(placed, {from: 'e1', to: 'c1'}).notation).toBe('O-O-O');
  });

  test('should say in words which side', () => {
    expect(scoreSheet.written(placed, {from: 'e1', to: 'c1'}).words).toBe('castles on the queen’s side');
  });

  test('should end with the check its rook gives', () => {
    expect(scoreSheet.written(new Map([...placed, ['f8', {side: 'black', kind: 'king'}]]), {from: 'e1', to: 'g1'}))
      .toEqual({
        notation: 'O-O+',
        words: 'castles on the king’s side, check',
        formal: 'Castles on the King’s side, check'
      });
  });
});

describe('a move in notation', () => {
  const pawns: Placement = new Map([
    ['e4', {side: 'white', kind: 'pawn'}],
    ['d5', {side: 'black', kind: 'pawn'}]
  ]);

  test('should give a pawn no letter', () => {
    expect(scoreSheet.written(pawns, {from: 'e4', to: 'e5'}).notation).toBe('e5');
  });

  test('should name the file a pawn takes from', () => {
    expect(scoreSheet.written(pawns, {from: 'e4', to: 'd5'}).notation).toBe('exd5');
  });

  test('should give a king a K', () => {
    expect(scoreSheet.written(new Map([['e1', {side: 'white', kind: 'king'}]]), {from: 'e1', to: 'e2'}).notation).toBe('Ke2');
  });

  test('should give a queen a Q', () => {
    expect(scoreSheet.written(new Map([['d1', {side: 'white', kind: 'queen'}]]), {from: 'd1', to: 'd4'}).notation).toBe('Qd4');
  });

  test('should give a rook an R', () => {
    expect(scoreSheet.written(new Map([['a1', {side: 'white', kind: 'rook'}]]), {from: 'a1', to: 'a4'}).notation).toBe('Ra4');
  });

  test('should give a bishop a B', () => {
    expect(scoreSheet.written(new Map([['c1', {side: 'white', kind: 'bishop'}]]), {from: 'c1', to: 'f4'}).notation).toBe('Bf4');
  });

  test('should give a knight an N', () => {
    expect(scoreSheet.written(new Map([['g1', {side: 'white', kind: 'knight'}]]), {from: 'g1', to: 'f3'}).notation).toBe('Nf3');
  });
});

describe('a move that a like piece could also make', () => {
  const onOneRank: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['h1', {side: 'white', kind: 'rook'}]
  ]);
  const onOneFile: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['a5', {side: 'white', kind: 'rook'}]
  ]);

  test('should name the file the piece came from', () => {
    expect(scoreSheet.written(onOneRank, {from: 'a1', to: 'd1'}).notation).toBe('Rad1');
  });

  test('should name the rank when both stand on one file', () => {
    expect(scoreSheet.written(onOneFile, {from: 'a1', to: 'a3'}).notation).toBe('R1a3');
  });

  test('should name the whole square when neither the file nor the rank is enough', () => {
    const threeQueens: Placement = new Map([
      ['e4', {side: 'white', kind: 'queen'}],
      ['h4', {side: 'white', kind: 'queen'}],
      ['h1', {side: 'white', kind: 'queen'}]
    ]);

    expect(scoreSheet.written(threeQueens, {from: 'h4', to: 'e1'}).notation).toBe('Qh4e1');
  });

  test('should name the file before the x when it takes', () => {
    const placementWithPawnToTake: Placement = new Map([...onOneRank, ['d1', {side: 'black', kind: 'pawn'}]]);

    expect(scoreSheet.written(placementWithPawnToTake, {from: 'a1', to: 'd1'}).notation).toBe('Raxd1');
  });

  test('should say in words which square the piece came from', () => {
    expect(scoreSheet.written(onOneRank, {from: 'a1', to: 'd1'}).words).toBe('rook on a1 to d1');
  });

  test('should name neither when the like piece is blocked', () => {
    const blocked: Placement = new Map([...onOneRank, ['f1', {side: 'white', kind: 'bishop'}]]);

    expect(scoreSheet.written(blocked, {from: 'a1', to: 'd1'}).notation).toBe('Rd1');
  });

  test('should name neither when the like piece is the other side’s', () => {
    const otherSides: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['h1', {side: 'black', kind: 'rook'}]
    ]);

    expect(scoreSheet.written(otherSides, {from: 'a1', to: 'd1'}).notation).toBe('Rd1');
  });

  test('should name neither when the like piece is pinned to its king', () => {
    const pinned: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['g1', {side: 'white', kind: 'knight'}],
      ['d2', {side: 'white', kind: 'knight'}],
      ['b4', {side: 'black', kind: 'bishop'}]
    ]);

    expect(scoreSheet.written(pinned, {from: 'g1', to: 'f3'}).notation).toBe('Nf3');
  });
});

describe('a move that attacks the other king', () => {
  const open: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['e8', {side: 'black', kind: 'king'}]
  ]);
  const shutIn: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['h8', {side: 'black', kind: 'king'}],
    ['g7', {side: 'black', kind: 'pawn'}],
    ['h7', {side: 'black', kind: 'pawn'}]
  ]);

  test('should end in a plus when it gives check', () => {
    expect(scoreSheet.written(open, {from: 'a1', to: 'e1'}).notation).toBe('Re1+');
  });

  test('should say in words that it gives check', () => {
    expect(scoreSheet.written(open, {from: 'a1', to: 'e1'}).words).toBe('rook to e1, check');
  });

  test('should end in a hash when it is checkmate', () => {
    expect(scoreSheet.written(shutIn, {from: 'a1', to: 'a8'}).notation).toBe('Ra8#');
  });

  test('should say in words that it is checkmate', () => {
    expect(scoreSheet.written(shutIn, {from: 'a1', to: 'a8'}).words).toBe('rook to a8, checkmate');
  });
});

describe('a move in the formal wording', () => {
  const formally = (placed: Placement, move: Move): string => scoreSheet.written(placed, move).formal;

  test('should name the file and count the rank from White’s side', () => {
    expect(formally(new Map([['g1', {side: 'white', kind: 'knight'}]]), {from: 'g1', to: 'f3'}))
      .toBe('Knight to King’s Bishop three');
  });

  test('should count the rank from Black’s side when Black moves', () => {
    expect(formally(new Map([['e7', {side: 'black', kind: 'pawn'}]]), {from: 'e7', to: 'e5'})).toBe('Pawn to King four');
  });

  test('should name the piece taken in place of the square', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn');
  });

  test('should end with check', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['e8', {side: 'black', kind: 'king'}]
    ]);

    expect(formally(placed, {from: 'a1', to: 'e1'})).toBe('Rook to King one, check');
  });

  test('should end with checkmate', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['h8', {side: 'black', kind: 'king'}],
      ['g7', {side: 'black', kind: 'pawn'}],
      ['h7', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'a1', to: 'a8'})).toBe('Rook to Queen’s Rook eight, checkmate');
  });

  test('should name the King’s side when the king castles there', () => {
    const placed: Placement = new Map([['e1', {side: 'white', kind: 'king'}], ['h1', {side: 'white', kind: 'rook'}]]);

    expect(formally(placed, {from: 'e1', to: 'g1'})).toBe('Castles on the King’s side');
  });

  test('should name the Queen’s side when the king castles there', () => {
    const placed: Placement = new Map([['e8', {side: 'black', kind: 'king'}], ['a8', {side: 'black', kind: 'rook'}]]);

    expect(formally(placed, {from: 'e8', to: 'c8'})).toBe('Castles on the Queen’s side');
  });

  test('should name the piece a pawn becomes', () => {
    expect(formally(new Map([['b7', {side: 'white', kind: 'pawn'}]]), {from: 'b7', to: 'b8', becomes: 'queen'}))
      .toBe('Pawn to Queen’s Knight eight, becoming a Queen');
  });

  test('should count Black’s last row as eight when Black’s pawn reaches it', () => {
    expect(formally(new Map([['b2', {side: 'black', kind: 'pawn'}]]), {from: 'b2', to: 'b1', becomes: 'queen'}))
      .toBe('Pawn to Queen’s Knight eight, becoming a Queen');
  });

  test('should name the piece a pawn becomes after the piece it takes', () => {
    const placed: Placement = new Map([['b7', {side: 'white', kind: 'pawn'}], ['c8', {side: 'black', kind: 'bishop'}]]);

    expect(formally(placed, {from: 'b7', to: 'c8', becomes: 'rook'})).toBe('Pawn takes Bishop, becoming a Rook');
  });

  test('should name the square a rook came from when another could have made the move', () => {
    const placed: Placement = new Map([['a1', {side: 'white', kind: 'rook'}], ['h1', {side: 'white', kind: 'rook'}]]);

    expect(formally(placed, {from: 'a1', to: 'd1'})).toBe('Rook on Queen’s Rook one to Queen one');
  });

  test('should name the square a knight took from when another could have taken', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}], ['c4', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight on King’s Bishop three takes Pawn');
  });

  test('should name the square a pawn took from when another could have taken', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'pawn'}], ['c4', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'e4', to: 'd5'})).toBe('Pawn on King four takes Pawn');
  });

  test('should leave out the square when only one pawn could have taken', () => {
    const placed: Placement = new Map([['e4', {side: 'white', kind: 'pawn'}], ['d5', {side: 'black', kind: 'pawn'}]]);

    expect(formally(placed, {from: 'e4', to: 'd5'})).toBe('Pawn takes Pawn');
  });

  test('should name the square a pawn took from in passing when another could have', () => {
    const placed: Placement = new Map([
      ['e5', {side: 'white', kind: 'pawn'}], ['c5', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'e5', to: 'd6'})).toBe('Pawn on King five takes Pawn in passing');
  });

  test('should name the square taken on when the piece could have taken the same kind elsewhere', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['d4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn on King five');
  });

  test('should name the square taken on when a like piece could have taken the same kind elsewhere', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}], ['b1', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['a3', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn on King five');
  });

  test('should name both squares when either alone could be another move', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}], ['c4', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['d4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight on King’s Bishop three takes Pawn on King five');
  });

  test('should name the square taken on before the piece a pawn becomes', () => {
    const placed: Placement = new Map([
      ['b7', {side: 'white', kind: 'pawn'}],
      ['a8', {side: 'black', kind: 'bishop'}], ['c8', {side: 'black', kind: 'bishop'}]
    ]);

    expect(formally(placed, {from: 'b7', to: 'c8', becomes: 'rook'}))
      .toBe('Pawn takes Bishop on Queen’s Bishop eight, becoming a Rook');
  });

  test('should leave out the square taken on when the piece elsewhere is of another kind', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['d4', {side: 'black', kind: 'bishop'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn');
  });

  test('should leave out the square taken on in passing, whatever else the pawn could take', () => {
    const placed: Placement = new Map([
      ['e5', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}], ['f6', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'e5', to: 'd6'})).toBe('Pawn takes Pawn in passing');
  });

  test('should never read the same for two moves open in one position', () => {
    const justPassed: Move = {from: 'd7', to: 'd5'};
    const crowded: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}], ['a1', {side: 'white', kind: 'rook'}], ['h1', {side: 'white', kind: 'rook'}],
      ['d4', {side: 'white', kind: 'rook'}], ['c3', {side: 'white', kind: 'knight'}],
      ['g3', {side: 'white', kind: 'knight'}], ['e5', {side: 'white', kind: 'pawn'}], ['b7', {side: 'white', kind: 'pawn'}],
      ['a8', {side: 'black', kind: 'bishop'}], ['c8', {side: 'black', kind: 'bishop'}],
      ['d5', {side: 'black', kind: 'pawn'}], ['e4', {side: 'black', kind: 'pawn'}], ['f6', {side: 'black', kind: 'pawn'}],
      ['h7', {side: 'black', kind: 'pawn'}], ['h8', {side: 'black', kind: 'king'}]
    ]);
    const open = squares.inOrder
      .flatMap(from => squares.inOrder.map((to): Move => ({from, to})))
      .filter(({from}) => crowded.has(from))
      .filter(move => arbiter.offers({placed: crowded, moves: [justPassed], turn: 'white', over: false}, move))
      .flatMap((move): readonly Move[] => pieces.promotes(crowded, move.from, move.to)
        ? (['queen', 'rook', 'bishop', 'knight'] as const).map(becomes => ({...move, becomes}))
        : [move]);

    const read = open.map(move => formally(crowded, move));

    expect(read).toEqual(expect.arrayContaining([
      'Castles on the King’s side', 'Castles on the Queen’s side',
      'Knight on Queen’s Bishop three takes Pawn on King four', 'Rook on Queen four to Queen one',
      'Pawn takes Pawn in passing', 'Pawn takes Bishop on Queen’s Rook eight, becoming a Queen'
    ]));
    expect(read.filter((words, at) => read.indexOf(words) !== at)).toEqual([]);
  });

  test('should say that a pawn takes in passing', () => {
    const placed: Placement = new Map([['e5', {side: 'white', kind: 'pawn'}], ['d5', {side: 'black', kind: 'pawn'}]]);

    expect(formally(placed, {from: 'e5', to: 'd6'})).toBe('Pawn takes Pawn in passing');
  });
});
