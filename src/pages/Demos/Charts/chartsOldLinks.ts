import {Path} from 'react-router';
import {Maybe, maybe, nothing, some} from '@ryandur/sand';
import {ChartKind} from '../readerSettings';
import {retiredChoices} from '../retiredChoices';
import type {OldLinks} from '../oldLinks';
import {chartKinds} from './chartKinds';
import {chartsBook} from './chartsBook';
import {firstPart} from './firstPart';
import {oldChartPages} from './oldChartPages';

const oldDeskName = 'charts';

const deskAtTheTab = (pathname: string, namesAsWritten: ReadonlySet<string>): Maybe<Path> =>
  pathname === chartsBook.address(chartsBook.drawTheChart) && namesAsWritten.has(oldDeskName)
    ? some({pathname: chartsBook.address(chartsBook.theWorkspace), search: '', hash: ''})
    : nothing();

const oldChartPage = (pathname: string): Maybe<ChartKind> =>
  maybe(chartKinds.all.find(kind => pathname === oldChartPages.of(kind)));

export const chartsOldLinks: OldLinks = {
  movedFrom: (pathname, _decoded, hash, namesAsWritten) => pathname === oldChartPages.drawTheChart
    ? some({pathname: chartsBook.address(chartsBook.drawTheChart), search: '', hash})
    : oldChartPage(pathname).map(firstPart.building).or(() => deskAtTheTab(pathname, namesAsWritten)),
  choicesImpliedAt: pathname => oldChartPage(pathname).map(kind => ({'demos-builds': kind})).orElse({}),
  retired: retiredChoices.from({})
};
