import {chartTravelChange} from '../chartTravelChange';
import {chartTravel} from '../chartTravel';

const deskBeforeDrop = 'price,pie,candles';

const deskChangedUnderCarry = 'pie,candles';

const carriedDown = chartTravel.reduce(
  chartTravel.reduce(chartTravel.initial,
    chartTravelChange.lifted({at: 0, pointer: 100, height: 90, charts: deskBeforeDrop})),
  chartTravelChange.swapped({held: 0, to: 1, pointer: 130}));

const carriedTwoDown = chartTravel.reduce(chartTravel.reduce(carriedDown, chartTravelChange.settled({at: 0})),
  chartTravelChange.swapped({held: 1, to: 2, pointer: 160}));

const dropped = chartTravel.reduce(carriedTwoDown, chartTravelChange.released({charts: deskBeforeDrop}));

describe('a chart carried past its neighbor', () => {
  test('stays in its new seat while the neighbor it pushed is still on its way into the old one', () => {
    const back = chartTravel.reduce(carriedDown, chartTravelChange.swapped({held: 1, to: 0, pointer: 100}));

    expect(back.aloft.orElse(-1)).toBe(1);
  });

  test('swaps back once the neighbor it pushed has settled', () => {
    const settled = chartTravel.reduce(carriedDown, chartTravelChange.settled({at: 0}));

    const back = chartTravel.reduce(settled, chartTravelChange.swapped({held: 1, to: 0, pointer: 100}));

    expect(back.aloft.orElse(-1)).toBe(0);
  });

  test('stays in its new seat when an older neighbor settles while the newer one is still on its way', () => {
    const carriedOnDown = chartTravel.reduce(carriedDown, chartTravelChange.swapped({held: 1, to: 2, pointer: 160}));
    const olderSettled = chartTravel.reduce(carriedOnDown, chartTravelChange.settled({at: 0}));

    const back = chartTravel.reduce(olderSettled, chartTravelChange.swapped({held: 2, to: 1, pointer: 130}));

    expect(back.aloft.orElse(-1)).toBe(2);
  });
});

describe('the seats a carried chart takes', () => {
  test('each seat is recorded with where the chart went, and how many seats it makes in all', () => {
    expect(carriedTwoDown.seated.orElse({to: -1, count: 0})).toEqual({to: 2, count: 2});
  });

  test('a second swap from the seat the chart already left is refused', () => {
    const stale = chartTravel.reduce(chartTravel.reduce(carriedDown, chartTravelChange.settled({at: 0})),
      chartTravelChange.swapped({held: 0, to: 1, pointer: 130}));

    expect(stale.seated.map(({count}) => count).orElse(0)).toBe(1);
  });

  test('a swap refused while the neighbor is on its way records no seat', () => {
    const refused = chartTravel.reduce(carriedDown, chartTravelChange.swapped({held: 1, to: 0, pointer: 100}));

    expect(refused.seated.map(({count}) => count).orElse(0)).toBe(1);
  });
});

describe('the order a carry draws', () => {
  test('moves only the carried chart, from where it was lifted to where it is held', () => {
    expect(chartTravel.arranged(['price', 'pie', 'candles'], carriedTwoDown, deskBeforeDrop))
      .toEqual(['pie', 'candles', 'price']);
  });

  test('moves the item it lifted when another holds the same value', () => {
    const deskWithARepeat = 'a,X,b,X';
    const lastLifted = chartTravel.reduce(chartTravel.initial,
      chartTravelChange.lifted({at: 3, pointer: 400, height: 90, charts: deskWithARepeat}));
    const carriedToFirst = chartTravel.reduce(lastLifted, chartTravelChange.swapped({held: 3, to: 0, pointer: 100}));

    expect(chartTravel.arranged(['a', 'X', 'b', 'X'], carriedToFirst, deskWithARepeat)).toEqual(['X', 'a', 'X', 'b']);
  });

  test('is the address\'s order when the desk changed under the carry', () => {
    expect(chartTravel.arranged(['pie', 'candles'], carriedTwoDown, deskChangedUnderCarry))
      .toEqual(['pie', 'candles']);
  });

  test('stays where the chart was dropped until the address takes the move', () => {
    expect(chartTravel.arranged(['price', 'pie', 'candles'], dropped, deskBeforeDrop))
      .toEqual(['pie', 'candles', 'price']);
  });

  test('is the address\'s order once the address has taken the move', () => {
    expect(chartTravel.arranged(['pie', 'candles', 'price'], dropped, 'pie,candles,price'))
      .toEqual(['pie', 'candles', 'price']);
  });

  test('is the address\'s order once the move has landed, whatever the address says next', () => {
    const landed = chartTravel.reduce(dropped, chartTravelChange.landed());

    expect(chartTravel.arranged(['price', 'pie', 'candles'], landed, deskBeforeDrop))
      .toEqual(['price', 'pie', 'candles']);
  });
});

describe('where a carry places its chart', () => {
  test('is one move, from the seat it was lifted from to the seat it was dropped in', () => {
    expect(dropped.placed.orElse({from: -1, to: -1, count: 0})).toEqual({from: 0, to: 2, count: 1});
  });

  test('is nothing when the chart is dropped back where it was lifted', () => {
    const lifted = chartTravel.reduce(chartTravel.initial,
      chartTravelChange.lifted({at: 1, pointer: 100, height: 90, charts: deskBeforeDrop}));

    const droppedWhereLifted = chartTravel.reduce(lifted, chartTravelChange.released({charts: deskBeforeDrop}));

    expect(droppedWhereLifted.placed.map(({count}) => count).orElse(0)).toBe(0);
  });

  test('is nothing when the desk changed under the carry', () => {
    const droppedOnAnotherDesk =
      chartTravel.reduce(carriedTwoDown, chartTravelChange.released({charts: deskChangedUnderCarry}));

    expect(droppedOnAnotherDesk.placed.map(({count}) => count).orElse(0)).toBe(0);
  });
});

describe('the seat a carry was lifted from', () => {
  test('is the seat it was lifted from, on the desk it was lifted from', () => {
    expect(chartTravel.liftedFrom(carriedTwoDown, deskBeforeDrop).orElse(-1)).toBe(0);
  });

  test('is nothing when the desk changed under the carry', () => {
    expect(chartTravel.liftedFrom(carriedTwoDown, deskChangedUnderCarry).orElse(-1)).toBe(-1);
  });
});

describe('a chart lifted just after a drop', () => {
  test('is not carried while the address has yet to take the move', () => {
    const liftedWhileLanding =
      chartTravel.reduce(dropped,
        chartTravelChange.lifted({at: 0, pointer: 100, height: 90, charts: deskBeforeDrop}));

    expect(liftedWhileLanding.aloft.orElse(-1)).toBe(-1);
  });

  test('is carried once the address has taken the move', () => {
    const liftAfterLanding = chartTravel.reduce(dropped,
      chartTravelChange.lifted({at: 0, pointer: 100, height: 90, charts: 'pie,candles,price'}));

    expect(liftAfterLanding.aloft.orElse(-1)).toBe(0);
  });
});

describe('a move', () => {
  test('is landing from the drop until the address takes it', () => {
    expect(chartTravel.isLanding(dropped, deskBeforeDrop)).toBe(true);
  });

  test('has landed once the address has taken it', () => {
    expect(chartTravel.isLanding(dropped, 'pie,candles,price')).toBe(false);
  });
});

describe('a drag let go after a lift refused during the landing', () => {
  test('keeps drawing the dropped move until the address takes it', () => {
    const refused =
      chartTravel.reduce(dropped,
        chartTravelChange.lifted({at: 0, pointer: 100, height: 90, charts: deskBeforeDrop}));
    const letGo = chartTravel.reduce(refused, chartTravelChange.released({charts: deskBeforeDrop}));

    expect(chartTravel.arranged(['price', 'pie', 'candles'], letGo, deskBeforeDrop))
      .toEqual(['pie', 'candles', 'price']);
  });
});

describe('the desk', () => {
  test('is in motion while a chart is carried', () => {
    expect(chartTravel.inMotion(carriedTwoDown, deskBeforeDrop)).toBe(true);
  });

  test('is in motion while a dropped move is landing', () => {
    expect(chartTravel.inMotion(dropped, deskBeforeDrop)).toBe(true);
  });

  test('is at rest when the desk changed under the carry', () => {
    expect(chartTravel.inMotion(carriedTwoDown, deskChangedUnderCarry)).toBe(false);
  });

  test('is at rest once the address has taken the move', () => {
    expect(chartTravel.inMotion(dropped, 'pie,candles,price')).toBe(false);
  });
});

describe('the seat a carry holds', () => {
  test('is the seat it was carried to, on the desk it was lifted from', () => {
    expect(chartTravel.heldAt(carriedTwoDown, deskBeforeDrop).orElse(-1)).toBe(2);
  });

  test('is no seat when the desk changed under the carry', () => {
    expect(chartTravel.heldAt(carriedTwoDown, deskChangedUnderCarry).orElse(-1)).toBe(-1);
  });
});
