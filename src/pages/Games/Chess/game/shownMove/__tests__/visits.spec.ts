import {Game, gameReading} from '@components/chess/game';
import {Visit, visits} from '../visits';

const played: Game = {
  place: 'e5', moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}], lastHappening: {type: 'ended'}
};

const {moves, lastHappening} = played;

const steppedTo = (visit: Visit, upTo: number): Visit =>
  visits.reduce(visit, visits.wentTo({upTo, saidBySlider: false, moves, during: lastHappening}));

const visitAtFirstMove = steppedTo({key: 'first'}, 1);

const steppedForward = steppedTo(steppedTo({key: 'first'}, 0), 1);

const shownIn = (visit: Visit): number => visits.moveShown(visit, moves);

const slidFrom = (visit: Visit): string | null =>
  gameReading.of(played, visit.replayPoint).on('e4').cameFrom().orNull();

describe('a visit to a finished game', () => {
  test('should keep the move shown when only the address is new', () => {
    expect(shownIn(visits.reduce(visitAtFirstMove, visits.readdressed({key: 'second', asked: 1})))).toBe(1);
  });

  test('should let go of the move shown when the visit is new', () => {
    expect(shownIn(visits.reduce(visitAtFirstMove, visits.visited({visit: {key: 'second'}})))).toBe(2);
  });

  test('should stay at the last move when it is told to play on from there', () => {
    expect(shownIn(visits.reduce({key: 'first'}, visits.playedOn({moves, during: lastHappening})))).toBe(2);
  });

  test('should not play on in a game whose moves have changed', () => {
    const playing = visits.reduce(visitAtFirstMove, visits.started({moves, during: lastHappening}));

    expect(visits.nextMoveMilliseconds(playing, [...moves]).orNull()).toBeNull();
  });

  test('should slide the piece from where it stood when the player steps forward', () => {
    expect(slidFrom(steppedForward)).toBe('e2');
  });

  test('should not slide a piece again once it has slid', () => {
    expect(slidFrom(visits.reduce(steppedForward, visits.slid()))).toBeNull();
  });
});
