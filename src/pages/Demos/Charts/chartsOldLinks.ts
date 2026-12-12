import {Maybe, maybe, some} from '@ryandur/sand';
import {ChartKind} from '../ReaderSettings';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {chartKinds} from './chart-kinds';
import {chartsBook} from './charts-book';
import {firstPartBuilding} from './first-part-building';
import {oldChartPages} from './old-chart-pages';

const oldChartPage = (pathname: string): Maybe<ChartKind> =>
  maybe(chartKinds.all.find(kind => pathname === oldChartPages.of(kind)));

export const chartsOldLinks: Mover = {
  movedFrom: (pathname, _decoded, hash) => pathname === oldChartPages.firstPart
    ? some({pathname: chartsBook.address(chartsBook.drawTheChart), search: '', hash})
    : oldChartPage(pathname).map(firstPartBuilding),
  retired: retiring({})
};
