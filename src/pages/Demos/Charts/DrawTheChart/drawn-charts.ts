import {BuiltChart} from '../../ReaderSettings';
import {chartKinds, Need} from '../chart-kinds';
import {chartsBook} from '../charts-book';

type DrawnChart = {
  opening: string;
  exhibitName: string;
  foot: string;
};

const opensOn = ({can, soThat}: Need): string => `${can}, so that ${soThat}.`;

const theSameBuckets = 'The same buckets of trades, drawn as the chart this tutorial builds.';

export const drawnCharts: Record<BuiltChart, DrawnChart> = {
  price: {
    opening: chartsBook.told[chartsBook.drawTheChart].says,
    exhibitName: 'A line through the closing prices',
    foot: 'Each point is one bucket of trades, at its close.'
  },
  candles: {opening: opensOn(chartKinds.candlesNeed), exhibitName: 'A candle for each bucket', foot: theSameBuckets},
  pressure: {
    opening: opensOn(chartKinds.pressureNeed),
    exhibitName: 'Bought above the line, sold below it',
    foot: theSameBuckets
  },
  pie: {opening: opensOn(chartKinds.pieNeed), exhibitName: 'One circle, cut with rotations', foot: theSameBuckets}
};
