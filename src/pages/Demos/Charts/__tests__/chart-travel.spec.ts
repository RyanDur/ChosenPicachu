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
    const settled = chartTravel.reduce(carriedDown, chartTravelChange.settled());

    const back = chartTravel.reduce(settled, chartTravelChange.swapped({held: 1, to: 0, pointer: 100}));

    expect(back.aloft.orElse(-1)).toBe(0);
  });
});
