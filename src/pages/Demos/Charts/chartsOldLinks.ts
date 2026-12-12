import {Path} from 'react-router';
import {Maybe, maybe, nothing, some} from '@ryandur/sand';
import {ChartKind} from '../ReaderSettings';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {chartKinds} from './chart-kinds';
import {chartsBook} from './charts-book';
import {firstPart} from './first-part';
import {oldChartPages} from './old-chart-pages';

const oldDeskName = 'charts';

const deskAtTheTab = (pathname: string, namesAsWritten: ReadonlySet<string>): Maybe<Path> =>
  pathname === chartsBook.address(chartsBook.drawTheChart) && namesAsWritten.has(oldDeskName)
    ? some({pathname: chartsBook.address(chartsBook.theWorkspace), search: '', hash: ''})
    : nothing();

const oldChartPage = (pathname: string): Maybe<ChartKind> =>
  maybe(chartKinds.all.find(kind => pathname === oldChartPages.of(kind)));

export const chartsOldLinks: Mover = {
  movedFrom: (pathname, _decoded, hash, namesAsWritten) => pathname === oldChartPages.drawTheChart
    ? some({pathname: chartsBook.address(chartsBook.drawTheChart), search: '', hash})
    : oldChartPage(pathname).map(firstPart.building).or(() => deskAtTheTab(pathname, namesAsWritten)),
  choicesImpliedAt: pathname => oldChartPage(pathname).map(kind => ({'demos-builds': kind})).orElse({}),
  retired: retiring({})
};
