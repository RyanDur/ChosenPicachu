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
  test('each seat is recorded with the chart it moved, where it went, and how many seats it makes in all', () => {
    const twice = chartTravel.reduce(chartTravel.reduce(carriedDown, chartTravelChange.settled({at: 0})),
      chartTravelChange.swapped({held: 1, to: 2, pointer: 160}));

    expect(twice.seated.orElse({held: -1, to: -1, count: 0})).toEqual({held: 1, to: 2, count: 2});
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
