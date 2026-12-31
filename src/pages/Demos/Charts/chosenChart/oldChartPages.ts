import {Maybe, maybe} from '@ryandur/sand';
import {demoTab, Tabs} from '@pages/Demos/tab';
import {ChartKind, chartKinds} from '../chartKinds';

const oldPageOf = (slug: string): string => `${demoTab.address(Tabs.charts)}${slug}/`;

const kindAt = (pathname: string): Maybe<ChartKind> =>
  maybe(chartKinds.all.find(kind => pathname === oldPageOf(kind)));

const drawingPart = oldPageOf('draw-the-chart');

export const oldChartPages = {
  drawingPart,
  kindAt,
  all: [drawingPart, ...chartKinds.all.map(oldPageOf)]
};
