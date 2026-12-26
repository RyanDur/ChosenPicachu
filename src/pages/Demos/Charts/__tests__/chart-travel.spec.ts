import {chartTravelChange} from '../chart-travel-change';
import {chartTravel} from '../chart-travel';

const carriedDown = chartTravel.reduce(
  chartTravel.reduce(chartTravel.initial, chartTravelChange.lifted({at: 0, pointer: 100, height: 90})),
  chartTravelChange.swapped({held: 0, to: 1, pointer: 130}));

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
    const twice = chartTravel.reduce(chartTravel.reduce(carriedDown, chartTravelChange.settled({at: 0})),
      chartTravelChange.swapped({held: 1, to: 2, pointer: 160}));

    expect(twice.seated.orElse({to: -1, count: 0})).toEqual({to: 2, count: 2});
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

const carriedTwoDown = chartTravel.reduce(chartTravel.reduce(carriedDown, chartTravelChange.settled({at: 0})),
  chartTravelChange.swapped({held: 1, to: 2, pointer: 160}));

describe('the order a carry draws', () => {
  test('moves only the carried chart, from where it was lifted to where it is held', () => {
    expect(chartTravel.arranged(['price', 'pie', 'candles'], carriedTwoDown)).toEqual(['pie', 'candles', 'price']);
  });

  test('is the order as it was once the chart is dropped', () => {
    const dropped = chartTravel.reduce(carriedTwoDown, chartTravelChange.released());

    expect(chartTravel.arranged(['pie', 'candles', 'price'], dropped)).toEqual(['pie', 'candles', 'price']);
  });
});

describe('where a carry places its chart', () => {
  test('is one move, from the seat it was lifted from to the seat it was dropped in', () => {
    const dropped = chartTravel.reduce(carriedTwoDown, chartTravelChange.released());

    expect(dropped.placed.orElse({from: -1, to: -1, count: 0})).toEqual({from: 0, to: 2, count: 1});
  });

  test('is nothing when the chart is dropped back where it was lifted', () => {
    const lifted = chartTravel.reduce(chartTravel.initial, chartTravelChange.lifted({at: 1, pointer: 100, height: 90}));

    const dropped = chartTravel.reduce(lifted, chartTravelChange.released());

    expect(dropped.placed.map(({count}) => count).orElse(0)).toBe(0);
  });
});
