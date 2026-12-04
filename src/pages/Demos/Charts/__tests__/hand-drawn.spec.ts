import {handDrawn} from '../DrawTheChart/hand-drawn';
import {handDrawnCandles} from '../DrawTheChart/hand-drawn-candles';
import {handDrawnPie} from '../DrawTheChart/hand-drawn-pie';
import {handDrawnPressure} from '../DrawTheChart/hand-drawn-pressure';
import {printed} from '../DrawTheChart/printed';
import {pieMeasures, pieShapes} from '../Pie';
import {pressureShapes} from '../Pressure';

describe('printed.tenths', () => {
  test('rounds a place to a tenth', () => {
    expect(printed.tenths(34.2857)).toBe('34.3');
  });

  test('prints a whole place with no decimal', () => {
    expect(printed.tenths(60)).toBe('60');
  });
});

describe('the line drawn from the made-up buckets', () => {
  test('puts a point at each of the first four closes', () => {
    expect(handDrawn.ofBuckets(4).points).toEqual([
      {x: '0', y: '36'}, {x: '48', y: '60'}, {x: '96', y: '0'}, {x: '144', y: '24'}
    ]);
  });

  test('rescales every point once the next bucket is added', () => {
    expect(handDrawn.ofBuckets(5).points).toEqual([
      {x: '0', y: '22.5'}, {x: '40', y: '37.5'}, {x: '80', y: '0'}, {x: '120', y: '15'}, {x: '160', y: '60'}
    ]);
  });

  test('places each point to a tenth', () => {
    expect(handDrawn.ofBuckets(6).points).toEqual([
      {x: '0', y: '22.5'}, {x: '34.3', y: '37.5'}, {x: '68.6', y: '0'},
      {x: '102.9', y: '15'}, {x: '137.1', y: '60'}, {x: '171.4', y: '30'}
    ]);
  });

  test('moves the first close and the newest close with the rescale', () => {
    const {first, newest} = handDrawn.ofBuckets(5);

    expect([first, newest]).toEqual([{x: '0', y: '22.5'}, {x: '160', y: '60'}]);
  });

  test('is the buy side while the newest close is at or above the first', () => {
    expect(handDrawn.ofBuckets(4).side).toBe('buy-side');
  });

  test('is the sell side once the newest close falls below the first', () => {
    expect(handDrawn.ofBuckets(5).side).toBe('sell-side');
  });
});

describe('the candles drawn from the made-up buckets', () => {
  test('rises on the first candle, since it closed above its open', () => {
    expect(handDrawnCandles.ofBuckets(4).bodies[0].direction).toBe('up');
  });

  test('stands the first candle’s body on its open', () => {
    const [first] = handDrawnCandles.ofBuckets(4).bodies;

    expect(first.bodyTop + first.bodyHeight).toBeCloseTo(70, 1);
  });

  test('stretches the first candle’s body from its open to its close', () => {
    expect(handDrawnCandles.ofBuckets(4).bodies[0].bodyHeight).toBeCloseTo(30, 1);
  });

  test('stands the first candle’s wick in the middle of its bucket', () => {
    expect(handDrawnCandles.ofBuckets(4).bodies[0].center).toBeCloseTo(24, 1);
  });

  test('rescales the first candle once the next bucket reaches lower', () => {
    const [first] = handDrawnCandles.ofBuckets(5).bodies;

    expect(first.bodyTop + first.bodyHeight).toBeCloseTo(56, 1);
  });
});

describe('the pie cut from the made-up buckets', () => {
  test('pushes the bought wedge out along its own middle', () => {
    const [bought] = handDrawnPie.ofBuckets(4).cut;
    const {dx, dy} = pieShapes.explodedBy(bought, pieMeasures.partingGap);

    expect([dx, dy].map(printed.tenths)).toEqual(['3.9', '0.9']);
  });

  test('swings the bought wedge’s second half disc in by what it reaches past half a turn', () => {
    const [bought] = handDrawnPie.ofBuckets(4).cut;

    expect(pieShapes.sweepGates(bought).closing).toBeCloseTo(27.3, 1);
  });

  test('starts the sold wedge where bought ends', () => {
    const [, sold] = handDrawnPie.ofBuckets(4).cut;

    expect(pieShapes.degrees(sold.from)).toBeCloseTo(207.3, 1);
  });

  test('starts the sold wedge where the recut bought ends once the next bucket is added', () => {
    const [, sold] = handDrawnPie.ofBuckets(5).cut;

    expect(pieShapes.degrees(sold.from)).toBeCloseTo(171.8, 1);
  });
});

describe('the pressure bars drawn from the made-up buckets', () => {
  test('stands the first bucket’s bought bar on the middle line', () => {
    const [first] = handDrawnPressure.ofBuckets(4).bars;

    expect(pressureShapes.boughtPlace(first).foot).toBeCloseTo(52, 1);
  });

  test('raises the first bucket’s bought bar to its share of half the height', () => {
    const [first] = handDrawnPressure.ofBuckets(4).bars;

    expect(pressureShapes.boughtPlace(first).height).toBeCloseTo(39, 1);
  });

  test('hangs the first bucket’s sold bar from the middle line, its foot the line plus its height', () => {
    const [first] = handDrawnPressure.ofBuckets(4).bars;

    expect(pressureShapes.soldPlace(first).foot).toBeCloseTo(71.5, 1);
  });

  test('rescales the first bucket’s bought bar once the next bucket sells more', () => {
    const [first] = handDrawnPressure.ofBuckets(5).bars;

    expect(pressureShapes.boughtPlace(first).height).toBeCloseTo(34.7, 1);
  });
});
