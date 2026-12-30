import {generatePath} from 'react-router';
import {Maybe, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {ChartKind, chartKinds} from '../chartKinds';

const oldPageOf = (slug: string): string => `${generatePath(Paths.chartTutorial, {part: slug})}/`;

const kindAt = (pathname: string): Maybe<ChartKind> =>
  maybe(chartKinds.all.find(kind => pathname === oldPageOf(kind)));

const chartDrawingPart = oldPageOf('draw-the-chart');

export const oldChartPages = {
  chartDrawingPart,
  kindAt,
  all: [chartDrawingPart, ...chartKinds.all.map(oldPageOf)]
};
