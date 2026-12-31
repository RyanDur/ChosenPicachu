import {not} from '@ryandur/sand';
import {Move} from '../../move';
import {board, pieces, Board} from '../../pieces';
import {arbiter} from '../../rules';
import {squares} from '../../squares';
import {formally} from '../__test_support/formally';

describe('a move the formal wording tells apart from another', () => {
  test('should name the square a rook came from when another could have made the move', () => {
    const placed: Board = new Map([['a1', {side: 'white', kind: 'rook'}], ['h1', {side: 'white', kind: 'rook'}]]);

    expect(formally(placed, {from: 'a1', to: 'd1'})).toBe('Rook on Queen’s Rook one to Queen one');
  });

  test('should name the square a knight took from when another could have taken', () => {
    const placed: Board = new Map([
      ['f3', {side: 'white', kind: 'knight'}], ['c4', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight on King’s Bishop three takes Pawn');
  });

  test('should name the square a pawn took from when another could have taken', () => {
    const placed: Board = new Map([
      ['e4', {side: 'white', kind: 'pawn'}], ['c4', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'e4', to: 'd5'})).toBe('Pawn on King four takes Pawn');
  });

  test('should leave out the square when only one pawn could have taken', () => {
    const placed: Board = new Map([['e4', {side: 'white', kind: 'pawn'}], ['d5', {side: 'black', kind: 'pawn'}]]);

    expect(formally(placed, {from: 'e4', to: 'd5'})).toBe('Pawn takes Pawn');
  });

  test('should name the square a pawn took from in passing when another could have', () => {
    const placed: Board = new Map([
      ['e5', {side: 'white', kind: 'pawn'}], ['c5', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'e5', to: 'd6'})).toBe('Pawn on King five takes Pawn in passing');
  });

  test('should name the square taken on when the piece could have taken the same kind elsewhere', () => {
    const placed: Board = new Map([
      ['f3', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['d4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn on King five');
  });

  test('should name the square taken on when a like piece could have taken the same kind elsewhere', () => {
    const placed: Board = new Map([
      ['f3', {side: 'white', kind: 'knight'}], ['b1', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['a3', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn on King five');
  });

  test('should name both squares when either alone could be another move', () => {
    const placed: Board = new Map([
      ['f3', {side: 'white', kind: 'knight'}], ['c4', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['d4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight on King’s Bishop three takes Pawn on King five');
  });

  test('should name the square taken on before the piece a pawn becomes', () => {
    const placed: Board = new Map([
      ['b7', {side: 'white', kind: 'pawn'}],
      ['a8', {side: 'black', kind: 'bishop'}], ['c8', {side: 'black', kind: 'bishop'}]
    ]);

    expect(formally(placed, {from: 'b7', to: 'c8', becomes: 'rook'}))
      .toBe('Pawn takes Bishop on Queen’s Bishop eight, becoming a Rook');
  });

  test('should leave out the square taken on when the piece elsewhere is of another kind', () => {
    const placed: Board = new Map([
      ['f3', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}], ['d4', {side: 'black', kind: 'bishop'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn');
  });

  test('should leave out the square taken on in passing, whatever else the pawn could take', () => {
    const placed: Board = new Map([
      ['e5', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}], ['f6', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'e5', to: 'd6'})).toBe('Pawn takes Pawn in passing');
  });

  test('should never read the same for two moves open in one position', () => {
    const justPassed: Move = {from: 'd7', to: 'd5'};
    const crowded: Board = new Map([
      ['e1', {side: 'white', kind: 'king'}], ['a1', {side: 'white', kind: 'rook'}], ['h1', {side: 'white', kind: 'rook'}],
      ['d4', {side: 'white', kind: 'rook'}], ['c3', {side: 'white', kind: 'knight'}],
      ['g3', {side: 'white', kind: 'knight'}], ['e5', {side: 'white', kind: 'pawn'}], ['b7', {side: 'white', kind: 'pawn'}],
      ['a8', {side: 'black', kind: 'bishop'}], ['c8', {side: 'black', kind: 'bishop'}],
      ['d5', {side: 'black', kind: 'pawn'}], ['e4', {side: 'black', kind: 'pawn'}], ['f6', {side: 'black', kind: 'pawn'}],
      ['h7', {side: 'black', kind: 'pawn'}], ['h8', {side: 'black', kind: 'king'}]
    ]);
    const open = squares.inOrder
      .flatMap(from => squares.inOrder.map((to): Move => ({from, to})))
      .filter(({from}) => not(board.isEmpty(crowded, from)))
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
});
