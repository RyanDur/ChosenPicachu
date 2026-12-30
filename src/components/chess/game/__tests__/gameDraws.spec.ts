import {Square} from '../../squares';
import {pressedIn} from '../__test_support/pressedIn';
import {Game, game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading} from '../gameReading';

describe('fifty moves each without a capture or a pawn move', () => {
  const whiteKnight: readonly Square[] = ['b1', 'a3', 'c4', 'b6', 'a4', 'c3'];
  const blackKnight: readonly Square[] = ['g8', 'h6', 'g4', 'e5', 'g6', 'f4', 'h5', 'f6'];

  const nextOn = (round: readonly Square[], at: number): readonly Square[] =>
    [round[at % round.length], round[(at + 1) % round.length]];

  const knightsMoved = (played: Game, times: number): Game => pressedIn(
    played, ...Array.from({length: times}, (_, at) => [...nextOn(whiteKnight, at), ...nextOn(blackKnight, at)]).flat()
  );

  const blackBeforeFiftieth = pressedIn(knightsMoved(game.start, 49), ...nextOn(whiteKnight, 49));
  const fifty = 'Fifty moves have passed without a capture or a pawn move. The game is a draw.';

  test('should let the game go on before Black makes the fiftieth', () => {
    expect(gameReading.of(blackBeforeFiftieth).said()).toBe('Black to move');
  });

  test('should end the game when Black makes the fiftieth', () => {
    expect(gameReading.of(pressedIn(blackBeforeFiftieth, ...nextOn(blackKnight, 49))).said()).toBe(fifty);
  });

  test('should start the count again when a pawn moves', () => {
    const pawnMoved = pressedIn(blackBeforeFiftieth, 'a7', 'a6');

    expect(gameReading.of(pawnMoved).said()).toBe('White to move');
    expect(gameReading.of(pressedIn(pawnMoved, 'c4', 'b6')).said()).toBe('Black to move');
  });

  test('should start the count again when a piece is taken', () => {
    const blackThenWhite = Array.from(
      {length: 47}, (_, at) => [...nextOn(blackKnight, at), ...nextOn(whiteKnight, at)]
    );
    const whiteBeforeFiftieth = pressedIn(
      game.start, 'h2', 'h3', ...blackThenWhite.flat(),
      ...nextOn(blackKnight, 47), 'c3', 'd5', ...nextOn(blackKnight, 48), 'd5', 'b6', ...nextOn(blackKnight, 49)
    );

    expect(gameReading.of(pressedIn(whiteBeforeFiftieth, 'b6', 'c4')).said()).toBe(fifty);
    expect(gameReading.of(pressedIn(whiteBeforeFiftieth, 'b6', 'd7')).said()).toBe('Black to move');
  });

  test('should count from the last pawn move, not from the first move', () => {
    const onePawnEach = pressedIn(game.start, 'h2', 'h3', 'a7', 'a6');

    expect(gameReading.of(knightsMoved(onePawnEach, 49)).said()).toBe('White to move');
    expect(gameReading.of(knightsMoved(onePawnEach, 50)).said()).toBe(fifty);
  });
});

describe('a position that comes up again', () => {
  const knightsOutAndBack: readonly Square[] = ['g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8'];
  const twice = pressedIn(game.start, ...knightsOutAndBack);
  const threeTimes = pressedIn(twice, ...knightsOutAndBack);
  const fourTimes = pressedIn(threeTimes, ...knightsOutAndBack);
  const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';

  test('should offer no claim the second time', () => {
    expect(gameReading.of(twice).canClaimDraw()).toBe(false);
    expect(gameReading.of(twice).claimSaid()).toBe('');
  });

  test('should let either player claim a draw the third time', () => {
    expect(gameReading.of(threeTimes).canClaimDraw()).toBe(true);
    expect(gameReading.of(threeTimes).claimSaid()).toBe(claim);
  });

  test('should keep the game going the third time when nobody claims', () => {
    expect(gameReading.of(threeTimes).said()).toBe('White to move');
  });

  test('should be heard after the move that brought it up', () => {
    expect(gameReading.of(threeTimes).heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should still offer the claim the fourth time', () => {
    expect(gameReading.of(fourTimes).canClaimDraw()).toBe(true);
  });

  test('should offer no claim once a new position comes up', () => {
    expect(gameReading.of(pressedIn(threeTimes, 'e2', 'e4')).canClaimDraw()).toBe(false);
  });

  test('should end the game when a draw is claimed', () => {
    const claimed = gameReading.of(gameChange.reduce(threeTimes, gameChange.drawClaimed()));

    expect(claimed.said()).toBe('The same position came up three times, and a draw was claimed.');
    expect(claimed.heard()).toBe('The same position came up three times, and a draw was claimed.');
    expect(claimed.canClaimDraw()).toBe(false);
  });

  test('should play on when a draw is claimed before the third time', () => {
    expect(gameReading.of(gameChange.reduce(twice, gameChange.drawClaimed())).said()).toBe('White to move');
  });

  test('should keep the result of a game that is over when a draw is claimed', () => {
    const resigned = gameChange.reduce(threeTimes, gameChange.resigned(threeTimes));

    expect(gameReading.of(gameChange.reduce(resigned, gameChange.drawClaimed())).said())
      .toBe('White resigned. Black wins.');
  });

  test('should open a kept game that ended in a claimed draw with that ending', () => {
    const kept = game.comeBackTo({moves: threeTimes.moves, ending: {type: 'drawClaimed'}});

    expect(gameReading.of(kept).said()).toBe('The same position came up three times, and a draw was claimed.');
  });

  test('should end the game by itself the fifth time', () => {
    const fiveTimes = gameReading.of(pressedIn(fourTimes, ...knightsOutAndBack));

    expect(fiveTimes.said()).toBe('The same position has come up five times. The game is a draw.');
    expect(fiveTimes.canClaimDraw()).toBe(false);
  });
});
