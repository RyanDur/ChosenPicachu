import {ChartKind, chartKinds, Need} from '../chartKinds';
import {chartsBook} from '../partPages';

type DrawnChart = {
  opening: string;
  exhibitName: string;
  foot: string;
};

const opensOn = ({can, soThat}: Need): string => `${can}, so that ${soThat}.`;

const bucketsFoot = 'The same buckets of trades, drawn as the chart this tutorial builds.';

export const drawnCharts: Record<ChartKind, DrawnChart> = {
  price: {
    opening: chartsBook.overviews[chartsBook.chartDrawingPart].says,
    exhibitName: 'A line through the closing prices',
    foot: 'Each point is one bucket of trades, at its close.'
  },
  candles: {opening: opensOn(chartKinds.candlesNeed), exhibitName: 'A candle for each bucket', foot: bucketsFoot},
  pressure: {
    opening: opensOn(chartKinds.pressureNeed),
    exhibitName: 'Bought above the line, sold below it',
    foot: bucketsFoot
  },
  pie: {opening: opensOn(chartKinds.pieNeed), exhibitName: 'One circle, cut with rotations', foot: bucketsFoot}
};
