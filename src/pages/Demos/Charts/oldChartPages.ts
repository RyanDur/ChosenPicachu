import {generatePath} from 'react-router';
import {Paths} from '@navigation';
import {ChartKind} from '../readerSettings';
import {chartKinds} from './chartKinds';

const oldPageOf = (slug: string): string => `${generatePath(Paths.chartTutorial, {part: slug})}/`;

const drawTheChart = oldPageOf('draw-the-chart');

export const oldChartPages = {
  drawTheChart,
  of: (kind: ChartKind): string => oldPageOf(kind),
  all: [drawTheChart, ...chartKinds.all.map(oldPageOf)]
};
