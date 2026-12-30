import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {render, waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {standInAddresses} from '@__test_support/standInAddresses';
import {zonedTime} from '@components/dates/zonedTime';
import {readerTime} from '@page/pageTime/__test_support';
import {chartDesk} from '../../ChartDesk/__test_support/chartDesk';
import {Period, periods} from '@components/market/candles';

const HOUR_ALIGNED = 1699995600;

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

const flatRows = (count: number, stepSeconds: number): number[][] =>
  Array.from({length: count}, (_, index) => [HOUR_ALIGNED + index * stepSeconds, 49990, 50010, 50000, 50005, 1])
    .reverse();

const chartsWithHistory = async (stepSeconds: number, time = readerTime.in('UTC')): Promise<void> => {
  server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(rowsSpaced(stepSeconds))));
  render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} time={time}/>);
  await chartDesk.findChart('Candles');
};

const granularityAsked = (request: Request): number => Number(new URL(request.url).searchParams.get('granularity'));

describe('the chart periods', () => {
  test('switching from the day to the hour asks history for minute candles', async () => {
    const asked: URL[] = [];
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, ({request}) => {
      asked.push(new URL(request.url));
      return HttpResponse.json(rowsSpaced(granularityAsked(request)));
    }));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles:day')}/>);
    await chartDesk.findOnChart('Candles', '5 candles · 1h each');

    await chartDesk.choosePeriod('candle', 'hour');

    await chartDesk.findOnChart('Candles', '5 candles · 1m each');
    const chosen = asked[asked.length - 1].searchParams;
    expect(chosen.get('granularity')).toBe('60');
    expect(chosen.get('start')).not.toBeNull();
    expect(chosen.get('end')).not.toBeNull();
  });

  test('a workspace opened on the day never asks history for the hour', async () => {
    const asked: number[] = [];
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, ({request}) => {
      asked.push(granularityAsked(request));
      return HttpResponse.json(rowsSpaced(granularityAsked(request)));
    }));

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles:day')}/>);

    await chartDesk.findOnChart('Candles', '5 candles · 1h each');
    expect(asked).not.toContain(periods.bucketSeconds[Period.hour]);
  });

  test('choosing the day on the workspace’s candles draws the candles chart by the hour of each day', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, ({request}) => HttpResponse.json(rowsSpaced(granularityAsked(request)))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')}/>);
    await chartDesk.findOnChart('Candles', '5 candles · 1m each');

    await chartDesk.choosePeriod('candle', 'day');

    expect(await chartDesk.findOnChart('Candles', '5 candles · 1h each')).toBeVisible();
  });

  test('the price line measures its move from the close of its first candle, where its dotted line starts', async () => {
    await chartsWithHistory(60);

    expect(await chartDesk.findOnPriceCard('+$15.00')).toBeVisible();
  });

  test('the hour chart draws at most 60 candles when the history holds more', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(70, 60))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')}/>);

    expect(await chartDesk.findOnChart('Candles', '60 candles · 1m each')).toBeVisible();
  });

  test('the price line draws at most 60 points when the hour’s history holds more', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(70, 60))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price')}/>);

    await waitFor(() => expect(chartDesk.drawnPoints()).toBe(60));
  });

  test('the day chart draws at most 24 candles when the history holds more', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(30, 3600))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles:day')}/>);

    expect(await chartDesk.findOnChart('Candles', '24 candles · 1h each')).toBeVisible();
  });

  test('the week chart draws at most 28 candles when the history holds more', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(35, 21600))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles:week')}/>);

    expect(await chartDesk.findOnChart('Candles', '28 candles · 6h each')).toBeVisible();
  });

  test('a period with one candle names it in the singular', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(rowsSpaced(60).slice(0, 1))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')}/>);

    expect(await chartDesk.findOnChart('Candles', '1 candle · 1m each')).toBeVisible();
  });

  test('switching from the day to the hour draws the hour’s candles from history', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, ({request}) =>
      HttpResponse.json(rowsSpaced(granularityAsked(request)))));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles:day')}/>);
    await chartDesk.findOnChart('Candles', '5 candles · 1h each');

    await chartDesk.choosePeriod('candle', 'hour');

    expect(await chartDesk.findOnChart('Candles', '5 candles · 1m each')).toBeVisible();
    expect(chartDesk.onChart('Candles', '$50,010')).toBeVisible();
    expect(chartDesk.onChart('Candles', '$49,970')).toBeVisible();
    expect(chartDesk.ticksOn('Candles')).toEqual([zonedTime.hourAndMinute(HOUR_ALIGNED * 1000, 'UTC')]);
  });

  test('choosing the day draws the price line from history closes', async () => {
    await chartsWithHistory(3600);

    await chartDesk.choosePeriod('price', 'day');

    await waitFor(() => expect(chartDesk.drawnPoints()).toBe(5));
    expect(chartDesk.onPriceCard('$50,005.00')).toBeVisible();
    expect(chartDesk.onPriceCard('5 candles · 1h each')).toBeVisible();
  });

  test('the chosen period is marked as current', async () => {
    await chartsWithHistory(3600);

    await chartDesk.choosePeriod('price', 'day');

    expect(await chartDesk.findPeriodShown('price', 'day')).toBeInTheDocument();
    expect(chartDesk.currentPeriod('price')).toBe('day');
  });

  test('history that cannot load says so', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.error()));

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')}/>);
    await chartDesk.findChart('Candles');

    await chartDesk.choosePeriod('candle', 'week');
    expect(await chartDesk.findOnChart('Candles', 'history unavailable')).toBeVisible();
    expect(chartDesk.trouble('the candle history could not be reached')).toBeInTheDocument();
  });

  const heldHistory = (period: Period): (() => void) => {
    let release = (): void => undefined;
    const arrived = new Promise<void>(resolve => {
      release = resolve;
    });
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, async ({request}) => {
      const granularity = granularityAsked(request);
      if (granularity === periods.bucketSeconds[period]) {
        await arrived;
        return HttpResponse.json(rowsSpaced(granularity));
      }
      return HttpResponse.json(rowsSpaced(granularity).slice(0, 3));
    }));
    return release;
  };

  const opensChartsWithHourInHand = async (): Promise<void> => {
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')}/>);
    await chartDesk.findChart('Candles');
    await waitFor(() => expect(chartDesk.drawnCandles()).toBe(3));
    await waitFor(() => expect(chartDesk.drawnPoints()).toBe(3));
  };

  test('switching the period shows the loading view until history arrives', async () => {
    const releaseHistory = heldHistory(Period.day);
    await opensChartsWithHourInHand();

    await chartDesk.choosePeriod('candle', 'day');

    expect(await chartDesk.findLoadingOn('Candles')).toBeVisible();
    releaseHistory();
    await waitFor(() => expect(chartDesk.drawnCandles()).toBe(5));
    expect(chartDesk.loadingOn('Candles')).not.toBeInTheDocument();
  });

  test('while history loads the captions say so', async () => {
    const releaseHistory = heldHistory(Period.day);
    await opensChartsWithHourInHand();

    await chartDesk.choosePeriod('candle', 'day');
    await chartDesk.choosePeriod('price', 'day');

    expect(await chartDesk.findOnChart('Candles', 'loading history')).toBeInTheDocument();
    expect(await chartDesk.findOnPriceCard('loading history')).toBeInTheDocument();
    releaseHistory();
    await waitFor(() => expect(chartDesk.drawnCandles()).toBe(5));
    await waitFor(() => expect(chartDesk.drawnPoints()).toBe(5));
  });

  test('while history loads the price shows no number', async () => {
    const releaseHistory = heldHistory(Period.day);
    await opensChartsWithHourInHand();

    await chartDesk.choosePeriod('price', 'day');

    await chartDesk.findOnPriceCard('loading history');
    expect(chartDesk.foundOnChart('Price line', /^\$/)).not.toBeInTheDocument();
    releaseHistory();
    await waitFor(() => expect(chartDesk.drawnPoints()).toBe(5));
  });

  test('while the opening history loads the candles draw no scale', async () => {
    const releaseHistory = heldHistory(Period.hour);
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')}/>);

    await chartDesk.findOnChart('Candles', 'loading history');

    expect(chartDesk.foundOnChart('Candles', /^\$/)).not.toBeInTheDocument();
    releaseHistory();
  });

  test('with history in hand and no trade yet, the captions wait', async () => {
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')}/>);

    expect(await chartDesk.findOnChart('Candles', 'waiting for the first trade')).toBeInTheDocument();
    expect(await chartDesk.findOnPriceCard('waiting for the first trade')).toBeInTheDocument();
  });

  test('after a gap in the candles, the hour chart holds only the hour since', async () => {
    const gapEnd = HOUR_ALIGNED + 8 * 3600;
    const minutesFrom = (from: number): number[][] =>
      Array.from({length: 30}, (_, index) => [from + index * 60, 49990, 50010, 50000, 50005, 1]);
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () =>
      HttpResponse.json([...minutesFrom(HOUR_ALIGNED), ...minutesFrom(gapEnd)].reverse())));
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')}/>);

    expect(await chartDesk.findOnChart('Candles', '30 candles · 1m each')).toBeVisible();
  });

  describe('five hours behind UTC', () => {
    const inNewYork = readerTime.in('America/New_York');

    test('the candles mark the day by the reader\'s own clock', async () => {
      server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json(flatRows(24, 3600))));
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles:day')} time={inNewYork}/>);
      await chartDesk.findOnChart('Candles', '24 candles · 1h each');

      expect(chartDesk.ticksOn('Candles')).toEqual(['16:00', '20:00', '00:00', '04:00', '08:00', '12:00']);
    });

    test('the price line marks the day by the reader\'s own clock', async () => {
      await chartsWithHistory(3600, inNewYork);

      await chartDesk.choosePeriod('price', 'day');

      await waitFor(() => expect(chartDesk.drawnPoints()).toBe(5));
      expect(chartDesk.ticksOn('Price line')).toEqual(['16:00', '20:00']);
    });
  });
});
