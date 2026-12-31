import {Move} from '../../move';
import {placement} from '../../rules';
import {placementOf} from '../__test_support/placementOf';
import {pressedIn} from '../__test_support/pressedIn';
import {Game, game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading} from '../gameReading';

describe('a game of chess', () => {
  test('should start with the reader’s place on e2', () => {
    expect(game.start.place).toBe('e2');
  });

  test('should move the reader’s place to the square it is moved to', () => {
    expect(gameChange.reduce(game.start, gameChange.placeMoved({to: 'f2'})).place).toBe('f2');
  });

  test('should stand the pieces in their starting places before any move', () => {
    expect(placementOf(game.start)).toEqual(placement.starting);
  });

  test('should start with nothing picked', () => {
    expect(game.start.picked).toBeUndefined();
  });
});

describe('letting go', () => {
  test('should drop the pick', () => {
    expect(gameChange.reduce(pressedIn(game.start, 'e2'), gameChange.released()).picked).toBeUndefined();
  });

  test('should leave the board as it was', () => {
    expect(placementOf(gameChange.reduce(pressedIn(game.start, 'e2'), gameChange.released())))
      .toEqual(placement.starting);
  });

  test('should give back the very same game when nothing is held', () => {
    const moved = pressedIn(game.start, 'e2', 'e4');

    expect(gameChange.reduce(moved, gameChange.released())).toBe(moved);
  });
});

describe('a game whose moves come from elsewhere', () => {
  const kingsPawns: readonly Move[] = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}];
  const elsewhere = (played: Game): Game =>
    gameChange.reduce(played, gameChange.playedElsewhere({record: {moves: kingsPawns}}));

  test('should stand as it was left when it is come back to', () => {
    expect(gameReading.of(game.comeBackTo({moves: kingsPawns})).on('e5').named()).toBe('e5, black pawn');
  });

  test('should not say the last move again when it is come back to', () => {
    expect(gameReading.of(game.comeBackTo({moves: kingsPawns})).heard()).toBe('White to move');
  });

  test('should say a move made in another tab', () => {
    expect(gameReading.of(elsewhere(pressedIn(game.start, 'e2', 'e4'))).heard())
      .toBe('Black pawn, e7 to e5. White to move');
  });

  test('should let go of a picked piece when another tab moves', () => {
    expect(elsewhere(pressedIn(game.start, 'e2', 'e4', 'g8')).picked).toBeUndefined();
  });

  test('should leave the player on their own square when another tab moves', () => {
    expect(elsewhere(pressedIn(game.start, 'e2', 'e4', 'g8')).place).toBe('g8');
  });

  test('should not slide a move made in another tab', () => {
    expect(gameReading.of(elsewhere(pressedIn(game.start, 'e2', 'e4'))).on('e5').cameFrom().orNull()).toBeNull();
  });

  test('should say how the players ended it in another tab', () => {
    const resigned =
      gameChange.playedElsewhere({record: {moves: kingsPawns, ending: {type: 'resigned', side: 'white'}}});

    expect(gameReading.of(gameChange.reduce(game.start, resigned)).heard()).toBe('White resigned. Black wins.');
  });
});
