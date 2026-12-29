import {Path} from 'react-router';
import {Maybe, nothing, some} from '@ryandur/sand';
import {retiredChoices, type OldLinks} from '../oldLinks';
import {chartsBook} from './chartsBook';
import {firstPart} from './firstPart';
import {oldChartPages} from './oldChartPages';

const oldDeskName = 'charts';

const deskAtTheTab = (pathname: string, namesAsWritten: ReadonlySet<string>): Maybe<Path> =>
  pathname === chartsBook.address(chartsBook.drawTheChart) && namesAsWritten.has(oldDeskName)
    ? some({pathname: chartsBook.address(chartsBook.theWorkspace), search: '', hash: ''})
    : nothing();

export const chartsOldLinks: OldLinks = {
  movedFrom: (pathname, _decoded, hash, namesAsWritten) => pathname === oldChartPages.drawTheChart
    ? some({pathname: chartsBook.address(chartsBook.drawTheChart), search: '', hash})
    : oldChartPages.kindAt(pathname).map(firstPart.building).or(() => deskAtTheTab(pathname, namesAsWritten)),
  retired: retiredChoices.from({})
};
