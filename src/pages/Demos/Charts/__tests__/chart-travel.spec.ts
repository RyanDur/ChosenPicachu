import {chartTravel} from '../chart-travel';
import {chartTravelChange} from '../chart-travel-change';

const lifted = chartTravel.reduce(chartTravel.reduce(chartTravel.initial, chartTravelChange.armed(1)),
  chartTravelChange.lifted(1, 240));

describe('a chart carried along the desk', () => {
  test('should hold the lifted chart aloft, from where the pointer lifted it', () => {
    expect(lifted.aloft.orElse(-1)).toBe(1);
    expect(lifted.pointerYAtLastSeat).toBe(240);
  });

  test('should carry the held chart to the seat it swapped into, pushing the chart it passed', () => {
    const swapped = chartTravel.reduce(lifted, chartTravelChange.swapped(1, 2, 300));

    expect(swapped.aloft.orElse(-1)).toBe(2);
    expect(swapped.pointerYAtLastSeat).toBe(300);
    expect(swapped.pushed).toEqual({1: 'up'});
  });

  test('should hold nothing aloft or armed once the chart is released', () => {
    const released = chartTravel.reduce(lifted, chartTravelChange.released());

    expect(released.aloft.orElse(-1)).toBe(-1);
    expect(released.armed.orElse(-1)).toBe(-1);
  });

  test('should push no chart once the swap has settled', () => {
    const swapped = chartTravel.reduce(lifted, chartTravelChange.swapped(1, 0, 180));

    const settled = chartTravel.reduce(swapped, chartTravelChange.settled());

    expect(settled.pushed).toEqual({});
  });
});
