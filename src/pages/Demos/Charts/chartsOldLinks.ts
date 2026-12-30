import {Path} from 'react-router';
import {Maybe, nothing, some} from '@ryandur/sand';
import {retiredChoices, type OldLinks} from '../oldLinks';
import {chartsBook} from './partPages';
import {drawingPartAddress, oldChartPages} from './chosenChart';

const oldDeskName = 'charts';

const tabDeskPath = (pathname: string, namesAsWritten: ReadonlySet<string>): Maybe<Path> =>
  pathname === chartsBook.address(chartsBook.chartDrawingPart) && namesAsWritten.has(oldDeskName)
    ? some({pathname: chartsBook.address(chartsBook.workspacePart), search: '', hash: ''})
    : nothing();

export const chartsOldLinks: OldLinks = {
  movedFrom: (pathname, _decoded, hash, namesAsWritten) => pathname === oldChartPages.chartDrawingPart
    ? some({pathname: chartsBook.address(chartsBook.chartDrawingPart), search: '', hash})
    : oldChartPages.kindAt(pathname).map(drawingPartAddress.of).or(() => tabDeskPath(pathname, namesAsWritten)),
  retired: retiredChoices.from({})
};
