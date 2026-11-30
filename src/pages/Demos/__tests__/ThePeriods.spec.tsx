import {vi} from 'vitest';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demosAt} from '@pages/Demos/__test_support';
import {render, waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {HISTORY, server} from '@__test_support/server';
import {format} from 'date-fns';
import {chartsDesk} from '@pages/Demos/Charts/__test_support';
import {Period, periods} from '@pages/Demos/Market';

const HOUR_ALIGNED = 1699995600;
const DAY_ALIGNED = HOUR_ALIGNED + 3 * 3600;

const pricesOldestFirst = [
  [49970, 49995, 49985, 49990, 1.0],
  [49980, 50000, 49990, 50000, 1.5],
  [49985, 50005, 50000, 50002, 2.0],
  [49990, 50010, 50002, 50004, 1.2],
  [49990, 50008, 50004, 50005, 2.5]
];

const rowsSpaced = (stepSeconds: number): number[][] =>
  pricesOldestFirst
    .map(([low, high, open, close, volume], index) =>
      [HOUR_ALIGNED + index * stepSeconds, low, high, open, close, volume])
    .reverse();

const flatRows = (count: number, stepSeconds: number, from = HOUR_ALIGNED): number[][] =>
  Array.from({length: count}, (_, index) => [from + index * stepSeconds, 49990, 50010, 50000, 50005, 1])
    .reverse();

const chartsWithHistory = async (stepSeconds: number): Promise<void> => {
  server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(rowsSpaced(stepSeconds))));
  render(<TestApp at={demosAt('charts', '?charts=price,candles')}/>);
  await chartsDesk.findChart('Candles');
};

const granularityAsked = (request: Request): number => Number(new URL(request.url).searchParams.get('granularity'));

describe('the chart periods', () => {
  test('switching from the day to the hour asks history for minute candles', async () => {
    const asked: URL[] = [];
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, ({request}) => {
      asked.push(new URL(request.url));
      return HttpResponse.json(rowsSpaced(granularityAsked(request)));
    }));
    render(<TestApp at={demosAt('charts', '?charts=price,candles:day')}/>);
    await chartsDesk.findOnChart('Candles', '5 candles · 1h each');

    await chartsDesk.choosePeriod('candle', 'hour');

    await chartsDesk.findOnChart('Candles', '5 candles · 1m each');
    const chosen = asked[asked.length - 1].searchParams;
    expect(chosen.get('granularity')).toBe('60');
    expect(chosen.get('start')).not.toBeNull();
    expect(chosen.get('end')).not.toBeNull();
  });

  test('choosing the day on the candles page draws the candles chart by the hour of each day', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, ({request}) => HttpResponse.json(rowsSpaced(granularityAsked(request)))));
    render(<TestApp at={chartPageAt('candles')}/>);
    await chartsDesk.findOnChart('Candles', '5 candles · 1m each');

    await chartsDesk.choosePeriod('candle', 'day');

    expect(await chartsDesk.findOnChart('Candles', '5 candles · 1h each')).toBeVisible();
  });

  test('the price line measures its move from the close of its first candle, where its dotted line starts', async () => {
    await chartsWithHistory(60);

    expect(await chartsDesk.findOnPriceCard('+$15.00')).toBeVisible();
  });

  test('the hour chart draws at most 60 candles when the history holds more', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(70, 60))));
    render(<TestApp at={demosAt('charts', '?charts=candles')}/>);

    expect(await chartsDesk.findOnChart('Candles', '60 candles · 1m each')).toBeVisible();
  });

  test('the price line draws at most 60 points when the hour’s history holds more', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(70, 60))));
    render(<TestApp at={demosAt('charts', '?charts=price')}/>);

    await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(60));
  });

  test('the day chart draws at most 24 candles when the history holds more', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(30, 3600))));
    render(<TestApp at={demosAt('charts', '?charts=candles:day')}/>);

    expect(await chartsDesk.findOnChart('Candles', '24 candles · 1h each')).toBeVisible();
  });

  test('the week chart draws at most 28 candles when the history holds more', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(35, 21600))));
    render(<TestApp at={demosAt('charts', '?charts=candles:week')}/>);

    expect(await chartsDesk.findOnChart('Candles', '28 candles · 6h each')).toBeVisible();
  });

  test('a period with one candle names it in the singular', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(rowsSpaced(60).slice(0, 1))));
    render(<TestApp at={demosAt('charts', '?charts=candles')}/>);

    expect(await chartsDesk.findOnChart('Candles', '1 candle · 1m each')).toBeVisible();
  });

  test('switching from the day to the hour draws the hour’s candles from history', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, ({request}) =>
      HttpResponse.json(rowsSpaced(granularityAsked(request)))));
    render(<TestApp at={demosAt('charts', '?charts=price,candles:day')}/>);
    await chartsDesk.findOnChart('Candles', '5 candles · 1h each');

    await chartsDesk.choosePeriod('candle', 'hour');

    expect(await chartsDesk.findOnChart('Candles', '5 candles · 1m each')).toBeVisible();
    expect(chartsDesk.onChart('Candles', '$50,010')).toBeVisible();
    expect(chartsDesk.onChart('Candles', '$49,970')).toBeVisible();
    expect(chartsDesk.ticksOn('Candles')).toEqual([format(HOUR_ALIGNED * 1000, 'HH:mm')]);
  });

  test('choosing the day draws the price line from history closes', async () => {
    await chartsWithHistory(3600);

    await chartsDesk.choosePeriod('price', 'day');

    await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(5));
    expect(chartsDesk.onPriceCard('$50,005.00')).toBeVisible();
    expect(chartsDesk.onPriceCard('5 candles · 1h each')).toBeVisible();
  });

  test('the chosen period is marked as current', async () => {
    await chartsWithHistory(3600);

    await chartsDesk.choosePeriod('price', 'day');

    expect(await chartsDesk.findPeriodShown('price', 'day')).toBeInTheDocument();
    expect(chartsDesk.currentPeriod('price')).toBe('day');
  });

  test('history that cannot load says so', async () => {
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.error()));

    render(<TestApp at={demosAt('charts', '?charts=price,candles')}/>);
    await chartsDesk.findChart('Candles');

    await chartsDesk.choosePeriod('candle', 'week');
    expect(await chartsDesk.findOnChart('Candles', 'history unavailable')).toBeVisible();
    expect(chartsDesk.trouble('the candle history could not be reached')).toBeInTheDocument();
  });

  const heldHistory = (period: Period): (() => void) => {
    let release = (): void => undefined;
    const arrived = new Promise<void>(resolve => {
      release = resolve;
    });
    server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, async ({request}) => {
      const granularity = granularityAsked(request);
      if (granularity === periods.bucketSeconds[period]) {
        await arrived;
        return HttpResponse.json(rowsSpaced(granularity));
      }
      return HttpResponse.json(rowsSpaced(granularity).slice(0, 3));
    }));
    return release;
  };

  const chartsWithTheHourInHand = async (): Promise<void> => {
    render(<TestApp at={demosAt('charts', '?charts=price,candles')}/>);
    await chartsDesk.findChart('Candles');
    await waitFor(() => expect(chartsDesk.drawnCandles()).toBe(3));
    await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(3));
  };

  test('switching the period shows the loading view until history arrives', async () => {
    const releaseHistory = heldHistory(Period.day);
    await chartsWithTheHourInHand();

    await chartsDesk.choosePeriod('candle', 'day');

    expect(await chartsDesk.findLoadingOn('Candles')).toBeVisible();
    releaseHistory();
    await waitFor(() => expect(chartsDesk.drawnCandles()).toBe(5));
    expect(chartsDesk.loadingOn('Candles')).not.toBeInTheDocument();
  });

  test('while history loads the captions say so', async () => {
    const releaseHistory = heldHistory(Period.day);
    await chartsWithTheHourInHand();

    await chartsDesk.choosePeriod('candle', 'day');
    await chartsDesk.choosePeriod('price', 'day');

    expect(await chartsDesk.findOnChart('Candles', 'loading history')).toBeInTheDocument();
    expect(await chartsDesk.findOnPriceCard('loading history')).toBeInTheDocument();
    releaseHistory();
    await waitFor(() => expect(chartsDesk.drawnCandles()).toBe(5));
    await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(5));
  });

  test('while history loads the price shows no number', async () => {
    const releaseHistory = heldHistory(Period.day);
    await chartsWithTheHourInHand();

    await chartsDesk.choosePeriod('price', 'day');

    await chartsDesk.findOnPriceCard('loading history');
    expect(chartsDesk.foundOnChart('Price line', /^\$/)).not.toBeInTheDocument();
    releaseHistory();
    await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(5));
  });

  test('while the opening history loads the candles draw no scale', async () => {
    const releaseHistory = heldHistory(Period.hour);
    render(<TestApp at={demosAt('charts', '?charts=price,candles')}/>);

    await chartsDesk.findOnChart('Candles', 'loading history');

    expect(chartsDesk.foundOnChart('Candles', /^\$/)).not.toBeInTheDocument();
    releaseHistory();
  });

  test('with history in hand and no trade yet, the captions wait', async () => {
    render(<TestApp at={demosAt('charts', '?charts=price,candles')}/>);

    expect(await chartsDesk.findOnChart('Candles', 'waiting for the first trade')).toBeInTheDocument();
    expect(await chartsDesk.findOnPriceCard('waiting for the first trade')).toBeInTheDocument();
  });

  describe('marked by the reader\'s own clock', () => {
    const inZone = (zone: string): void => {
      beforeEach(() => vi.stubEnv('TZ', zone));
      afterEach(() => vi.unstubAllEnvs());
    };
    const dayOfHours = (): void => {
      server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(24, 3600))));
      render(<TestApp at={demosAt('charts', '?charts=candles:day')}/>);
    };
    const weekOfQuarterDays = (): void => {
      server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(28, 21600, DAY_ALIGNED))));
      render(<TestApp at={demosAt('charts', '?charts=candles:week')}/>);
    };

    describe('five hours behind UTC', () => {
      inZone('America/New_York');

      test('the day chart marks every fourth hour of the reader\'s day, on the hour', async () => {
        dayOfHours();
        await chartsDesk.findOnChart('Candles', '24 candles · 1h each');

        expect(chartsDesk.ticksOn('Candles')).toEqual(['16:00', '20:00', '00:00', '04:00', '08:00', '12:00']);
      });

      test('the week chart marks every second midnight of the reader\'s calendar', async () => {
        weekOfQuarterDays();
        await chartsDesk.findOnChart('Candles', '28 candles · 6h each');

        expect(chartsDesk.ticksOn('Candles')).toEqual(['Nov 15', 'Nov 17', 'Nov 19', 'Nov 21']);
      });

      test('the price line marks the day by the reader\'s clock too', async () => {
        await chartsWithHistory(3600);

        await chartsDesk.choosePeriod('price', 'day');

        await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(5));
        expect(chartsDesk.ticksOn('Price line')).toEqual(['16:00', '20:00']);
      });
    });

    describe('where the clocks jump forward at midnight', () => {
      inZone('America/Havana');

      test('the week chart marks the start of each day, at midnight once the jump has passed', async () => {
        server.use(http.get(`${HISTORY}/products/BTC-USD/candles`, () =>
          HttpResponse.json(flatRows(28, 21600, Date.UTC(2023, 2, 10, 5) / 1000))));
        render(<TestApp at={demosAt('charts', '?charts=candles:week')}/>);
        await chartsDesk.findOnChart('Candles', '28 candles · 6h each');

        expect(chartsDesk.tickInstantsOn('Candles')).toEqual([
          '2023-03-10T05:00:00.000Z', '2023-03-12T05:00:00.000Z', '2023-03-14T04:00:00.000Z', '2023-03-16T04:00:00.000Z'
        ]);
      });
    });

    describe('five and a half hours ahead of UTC', () => {
      inZone('Asia/Kolkata');

      test('the day chart marks every fourth hour of the reader\'s day, on the hour, where no candle starts', async () => {
        dayOfHours();
        await chartsDesk.findOnChart('Candles', '24 candles · 1h each');

        expect(chartsDesk.ticksOn('Candles')).toEqual(['04:00', '08:00', '12:00', '16:00', '20:00', '00:00']);
      });

      test('the week chart marks every second midnight of the reader\'s calendar, where no candle starts', async () => {
        weekOfQuarterDays();
        await chartsDesk.findOnChart('Candles', '28 candles · 6h each');

        expect(chartsDesk.ticksOn('Candles')).toEqual(['Nov 17', 'Nov 19', 'Nov 21']);
      });
    });
  });
});
