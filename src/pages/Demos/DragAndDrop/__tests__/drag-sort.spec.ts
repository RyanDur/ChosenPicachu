import {describe, expect, it} from 'vitest';
import {dragSort} from '../drag-sort';
import {dragSortChange} from '../drag-sort-change';
import {slideStarts} from '../slide-starts';

describe('a release', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C'], animated: false});

  it('is not a move on its own', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted('A'));

    expect(dragSort.reduce(lifted, dragSortChange.released()).report.orNull()).toBeNull();
  });
});

describe('a drag that ends with no drop', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C'], animated: true});
  const withBStillSlidingFromADrop = [
    dragSortChange.lifted('A'), dragSortChange.crossed(1, false), dragSortChange.dropped(), dragSortChange.released()
  ].reduce(dragSort.reduce, resting);

  it('should leave the next drag free to cross the neighbor it set sliding', () => {
    const canceledPastB = [dragSortChange.lifted('A'), dragSortChange.crossed(1, false), dragSortChange.released()]
      .reduce(dragSort.reduce, resting);

    const crossedAgain = [dragSortChange.lifted('A'), dragSortChange.crossed(1, false)]
      .reduce(dragSort.reduce, canceledPastB);

    expect(crossedAgain.order).toEqual(['B', 'A', 'C']);
  });

  it('should leave a neighbor still sliding from the last drop, when it ends where it started', () => {
    const canceledInPlace = [dragSortChange.lifted('C'), dragSortChange.released()]
      .reduce(dragSort.reduce, withBStillSlidingFromADrop);

    expect(dragSort.reduce(canceledInPlace, dragSortChange.stepped('B', 1)).report.orNull())
      .toEqual({item: 'B', landedAt: 0, outcome: 'stayed'});
  });

  it('should leave a neighbor still sliding from the last drop, when it goes back', () => {
    const canceledPastA = [dragSortChange.lifted('C'), dragSortChange.crossed(1, true), dragSortChange.released()]
      .reduce(dragSort.reduce, withBStillSlidingFromADrop);

    expect(dragSort.reduce(canceledPastA, dragSortChange.stepped('B', 1)).report.orNull())
      .toEqual({item: 'B', landedAt: 0, outcome: 'stayed'});
  });
});

describe('a drop', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C'], animated: true});

  it('is accepted while one of the list’s own items is held', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted('A'));

    expect(dragSort.accepts(lifted.held)).toBe(true);
  });

  it('is refused while none of the list’s own items is held, as when the drag came from elsewhere', () => {
    expect(dragSort.accepts(resting.held)).toBe(false);
  });
});

describe('a keyboard step', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C'], animated: true});

  it('an item stepped past the end of the list stays where it is', () => {
    expect(dragSort.reduce(resting, dragSortChange.stepped('C', 1)).order).toEqual(['A', 'B', 'C']);
  });

  it('an item still sliding ignores another step', () => {
    const stepped = dragSort.reduce(resting, dragSortChange.stepped('A', 1));

    expect(dragSort.reduce(stepped, dragSortChange.stepped('A', 1)).order).toEqual(['B', 'A', 'C']);
  });

  it('a step into a neighbor still sliding is ignored', () => {
    const stepped = dragSort.reduce(resting, dragSortChange.stepped('A', 1));

    expect(dragSort.reduce(stepped, dragSortChange.stepped('C', -1)).order).toEqual(['B', 'A', 'C']);
  });

  it('an item that slides again runs its new slide under the other name, so the browser starts it over', () => {
    const stepped = dragSort.reduce(resting, dragSortChange.stepped('A', 1));
    const settled = dragSort.reduce(dragSort.reduce(stepped, dragSortChange.slid('A')), dragSortChange.slid('B'));

    const steppedAgain = dragSort.reduce(settled, dragSortChange.stepped('B', 1));

    expect([stepped, steppedAgain].map(({slideStarts: starts}) => slideStarts.underway(starts, 'B').map(({again}) => again).orNull()))
      .toEqual([false, true]);
  });
});

describe('a crossing', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C'], animated: true});

  it('a crossing over an item still sliding is ignored', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted('A'));
    const crossed = dragSort.reduce(lifted, dragSortChange.crossed(1));

    expect(dragSort.reduce(crossed, dragSortChange.crossed(0)).order).toEqual(['B', 'A', 'C']);
  });

  it('a carried item never trades past an item still sliding', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted('B'));
    const pastC = dragSort.reduce(lifted, dragSortChange.crossed(2));

    expect(dragSort.reduce(pastC, dragSortChange.crossed(0)).order).toEqual(['A', 'C', 'B']);
  });

  it('a carried item flicked past two items slides both into the places it left', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted('A'));
    const {slideStarts: starts} = dragSort.reduce(lifted, dragSortChange.crossed(2));

    expect(['B', 'C'].map(item => slideStarts.underway(starts, item).map(({places}) => places).orNull()))
      .toEqual([1, 1]);
  });

  it('a carried item still sliding ignores a crossing', () => {
    const pastB = dragSort.reduce(dragSort.reduce(resting, dragSortChange.lifted('A')), dragSortChange.crossed(1));
    const droppedPastB = dragSort.reduce(dragSort.reduce(pastB, dragSortChange.dropped()), dragSortChange.released());
    const liftedWhileSliding = dragSort.reduce(droppedPastB, dragSortChange.lifted('B'));

    expect(dragSort.reduce(liftedWhileSliding, dragSortChange.crossed(1)).order).toEqual(['B', 'A', 'C']);
  });

  it('a crossing reported again after the carried item took that seat does not stop the carry', () => {
    const pastB = dragSort.reduce(dragSort.reduce(resting, dragSortChange.lifted('A')), dragSortChange.crossed(1));
    const reportedAgain = dragSort.reduce(pastB, dragSortChange.crossed(1));

    expect(dragSort.reduce(reportedAgain, dragSortChange.crossed(2)).order).toEqual(['B', 'C', 'A']);
  });

  describe('with D sliding from a step, and a carried A crossing B', () => {
    const steppedPast = dragSort.reduce(dragSort.initial({items: ['A', 'B', 'C', 'D'], animated: true}),
      dragSortChange.stepped('C', 1));
    const pastB = dragSort.reduce(dragSort.reduce(steppedPast, dragSortChange.lifted('A')), dragSortChange.crossed(1));

    it('the crossing leaves D sliding, so a step of D is ignored', () => {
      expect(dragSort.reduce(pastB, dragSortChange.stepped('D', -1)).order).toEqual(['B', 'A', 'D', 'C']);
    });

    it('the end of B\'s slide leaves D sliding, so a step of D is ignored', () => {
      const bSettled = dragSort.reduce(pastB, dragSortChange.slid('B'));

      expect(dragSort.reduce(bSettled, dragSortChange.stepped('D', -1)).order).toEqual(['B', 'A', 'D', 'C']);
    });
  });
});

describe('the item left behind', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C'], animated: false});

  it('should leave the lifted item faded once the picture is taken', () => {
    const pictured = [dragSortChange.lifted('A'), dragSortChange.pictureTaken()].reduce(dragSort.reduce, resting);

    expect(pictured.held.orNull()).toEqual({item: 'A', pictureTaken: true});
  });

  it('should fade nothing on a new lift until its picture is taken, even after a drag that never ended', () => {
    const relifted = [dragSortChange.lifted('A'), dragSortChange.pictureTaken(), dragSortChange.lifted('B')]
      .reduce(dragSort.reduce, resting);

    expect(relifted.held.orNull()).toEqual({item: 'B', pictureTaken: false});
  });
});
