import {describe, expect, it} from 'vitest';
import {dragSort} from '../dragSort';
import {dragSortChange} from '../dragSortChange';
import {slideStarts} from '../../itemSlide';

describe('a release', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C']});

  it('is not a move on its own', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted({item: 'A'}));

    expect(dragSort.reduce(lifted, dragSortChange.released()).report.orNull()).toBeNull();
  });
});

describe('a drag that ends with no drop', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C']});
  const stateWithBSliding = [
    dragSortChange.lifted({item: 'A'}), dragSortChange.crossed({at: 1}), dragSortChange.dropped(), dragSortChange.released()
  ].reduce(dragSort.reduce, resting);

  it('should not say the item went back when it was already carried back to where it started', () => {
    const carriedBack = [
      dragSortChange.lifted({item: 'A'}), dragSortChange.crossed({at: 1}), dragSortChange.slid({item: 'B'}),
      dragSortChange.crossed({at: 0}), dragSortChange.released()
    ].reduce(dragSort.reduce, resting);

    expect(carriedBack.report.orNull()).toEqual({item: 'A', landedAt: 0, outcome: 'moved'});
  });

  it('should leave the next drag free to cross the neighbor it set sliding', () => {
    const canceledPastB = [dragSortChange.lifted({item: 'A'}), dragSortChange.crossed({at: 1}), dragSortChange.released()]
      .reduce(dragSort.reduce, resting);

    const crossedAgain = [dragSortChange.lifted({item: 'A'}), dragSortChange.crossed({at: 1})]
      .reduce(dragSort.reduce, canceledPastB);

    expect(crossedAgain.order).toEqual(['B', 'A', 'C']);
  });

  it('should leave a neighbor still sliding from the last drop, when it ends where it started', () => {
    const canceledInPlace = [dragSortChange.lifted({item: 'C'}), dragSortChange.released()]
      .reduce(dragSort.reduce, stateWithBSliding);

    expect(dragSort.reduce(canceledInPlace, dragSortChange.stepped({item: 'B', step: 1})).report.orNull())
      .toEqual({item: 'B', landedAt: 0, outcome: 'stayed'});
  });

  it('should leave a neighbor still sliding from the last drop, when it goes back', () => {
    const canceledPastA = [dragSortChange.lifted({item: 'C'}), dragSortChange.crossed({at: 1}), dragSortChange.released()]
      .reduce(dragSort.reduce, stateWithBSliding);

    expect(dragSort.reduce(canceledPastA, dragSortChange.stepped({item: 'B', step: 1})).report.orNull())
      .toEqual({item: 'B', landedAt: 0, outcome: 'stayed'});
  });
});

describe('a drop', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C']});

  it('is accepted while one of the list’s own items is held', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted({item: 'A'}));

    expect(dragSort.accepts(lifted.held)).toBe(true);
  });

  it('is refused while none of the list’s own items is held, as when the drag came from elsewhere', () => {
    expect(dragSort.accepts(resting.held)).toBe(false);
  });
});

describe('a grip', () => {
  const gripped = dragSort.reduce(dragSort.initial({items: ['A', 'B', 'C']}), dragSortChange.gripped({item: 'A'}));

  it('is on the item the reader pressed', () => {
    expect(dragSort.isGripped(gripped, 'A')).toBe(true);
  });

  it('is on no other item', () => {
    expect(dragSort.isGripped(gripped, 'B')).toBe(false);
  });

  it('is gone once the press ends', () => {
    expect(dragSort.isGripped(dragSort.reduce(gripped, dragSortChange.gripEnded()), 'A')).toBe(false);
  });
});

describe('a keyboard step', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C']});

  it('an item stepped past the end of the list stays where it is', () => {
    expect(dragSort.reduce(resting, dragSortChange.stepped({item: 'C', step: 1})).order).toEqual(['A', 'B', 'C']);
  });

  it('should walk an item back to its old place once the slides have ended', () => {
    const thereAndBack = [
      dragSortChange.stepped({item: 'A', step: 1}), dragSortChange.slid({item: 'A'}), dragSortChange.slid({item: 'B'}),
      dragSortChange.stepped({item: 'A', step: -1})
    ].reduce(dragSort.reduce, resting);

    expect(thereAndBack.order).toEqual(['A', 'B', 'C']);
  });

  it('an item still sliding ignores another step', () => {
    const stepped = dragSort.reduce(resting, dragSortChange.stepped({item: 'A', step: 1}));

    expect(dragSort.reduce(stepped, dragSortChange.stepped({item: 'A', step: 1})).order).toEqual(['B', 'A', 'C']);
  });

  it('a step into a neighbor still sliding is ignored', () => {
    const stepped = dragSort.reduce(resting, dragSortChange.stepped({item: 'A', step: 1}));

    expect(dragSort.reduce(stepped, dragSortChange.stepped({item: 'C', step: -1})).order).toEqual(['B', 'A', 'C']);
  });

  it('an item that slides again runs its new slide under the other name, so the browser starts it over', () => {
    const stepped = dragSort.reduce(resting, dragSortChange.stepped({item: 'A', step: 1}));
    const settled = dragSort.reduce(dragSort.reduce(stepped, dragSortChange.slid({item: 'A'})), dragSortChange.slid({item: 'B'}));

    const steppedAgain = dragSort.reduce(settled, dragSortChange.stepped({item: 'B', step: 1}));

    expect([stepped, steppedAgain].map(({slideStarts: starts}) => slideStarts.underway(starts, 'B').map(({again}) => again).orNull()))
      .toEqual([false, true]);
  });
});

describe('a crossing', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C']});

  it('a crossing over an item still sliding is ignored', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted({item: 'A'}));
    const crossed = dragSort.reduce(lifted, dragSortChange.crossed({at: 1}));

    expect(dragSort.reduce(crossed, dragSortChange.crossed({at: 0})).order).toEqual(['B', 'A', 'C']);
  });

  it('a carried item never trades past an item still sliding', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted({item: 'B'}));
    const pastC = dragSort.reduce(lifted, dragSortChange.crossed({at: 2}));

    expect(dragSort.reduce(pastC, dragSortChange.crossed({at: 0})).order).toEqual(['A', 'C', 'B']);
  });

  it('a carried item flicked past two items slides both into the places it left', () => {
    const lifted = dragSort.reduce(resting, dragSortChange.lifted({item: 'A'}));
    const {slideStarts: starts} = dragSort.reduce(lifted, dragSortChange.crossed({at: 2}));

    expect(['B', 'C'].map(item => slideStarts.underway(starts, item).map(({places}) => places).orNull()))
      .toEqual([1, 1]);
  });

  it('a carried item still sliding ignores a crossing', () => {
    const pastB = dragSort.reduce(dragSort.reduce(resting, dragSortChange.lifted({item: 'A'})), dragSortChange.crossed({at: 1}));
    const droppedPastB = dragSort.reduce(dragSort.reduce(pastB, dragSortChange.dropped()), dragSortChange.released());
    const liftedWhileSliding = dragSort.reduce(droppedPastB, dragSortChange.lifted({item: 'B'}));

    expect(dragSort.reduce(liftedWhileSliding, dragSortChange.crossed({at: 1})).order).toEqual(['B', 'A', 'C']);
  });

  it('a crossing reported again after the carried item took that seat does not stop the carry', () => {
    const pastB = dragSort.reduce(dragSort.reduce(resting, dragSortChange.lifted({item: 'A'})), dragSortChange.crossed({at: 1}));
    const reportedAgain = dragSort.reduce(pastB, dragSortChange.crossed({at: 1}));

    expect(dragSort.reduce(reportedAgain, dragSortChange.crossed({at: 2})).order).toEqual(['B', 'C', 'A']);
  });

  describe('with D sliding from a step, and a carried A crossing B', () => {
    const steppedPast = dragSort.reduce(dragSort.initial({items: ['A', 'B', 'C', 'D']}),
      dragSortChange.stepped({item: 'C', step: 1}));
    const pastB = dragSort.reduce(dragSort.reduce(steppedPast, dragSortChange.lifted({item: 'A'})), dragSortChange.crossed({at: 1}));

    it('the crossing leaves D sliding, so a step of D is ignored', () => {
      expect(dragSort.reduce(pastB, dragSortChange.stepped({item: 'D', step: -1})).order).toEqual(['B', 'A', 'D', 'C']);
    });

    it('the end of B\'s slide leaves D sliding, so a step of D is ignored', () => {
      const bSettled = dragSort.reduce(pastB, dragSortChange.slid({item: 'B'}));

      expect(dragSort.reduce(bSettled, dragSortChange.stepped({item: 'D', step: -1})).order).toEqual(['B', 'A', 'D', 'C']);
    });
  });
});

describe('the item left behind', () => {
  const resting = dragSort.initial({items: ['A', 'B', 'C']});

  it('should leave only the lifted item faded once the picture is taken', () => {
    const pictured = [dragSortChange.lifted({item: 'A'}), dragSortChange.pictureTaken()].reduce(dragSort.reduce, resting);

    expect(['A', 'B', 'C'].filter(item => dragSort.isLeftBehind(pictured, item))).toEqual(['A']);
  });

  it('should fade nothing on a new lift until its picture is taken, even after a drag that never ended', () => {
    const relifted = [dragSortChange.lifted({item: 'A'}), dragSortChange.pictureTaken(), dragSortChange.lifted({item: 'B'})]
      .reduce(dragSort.reduce, resting);

    expect(['A', 'B', 'C'].filter(item => dragSort.isLeftBehind(relifted, item))).toEqual([]);
  });
});
