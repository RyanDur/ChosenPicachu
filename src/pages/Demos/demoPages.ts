import {matchOn, maybe, Maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import type {Listing} from '@page';
import {accordionPartListings, accordionParts} from './Accordions/partPages';
import {oldChartPages} from './Charts/chosenChart';
import {chartPartListings, chartsBook} from './Charts/partPages';
import {demoTabListings, Tabs, demoTab} from './tab';
import {dragSortBook, dragSortPartListings} from './DragAndDrop/partPages';
import {tableParts, tablePartListings, tableTutorialListings, tableTutorials} from './Tables/partPages';
import {zIndexPartListings, zIndexParts} from './ZIndex/partPages';

export type Demo = {tab: Tabs; pageName: string; listed: Listing};

const headingOf = (tab: Tabs): string => `Demos ${demoTab.names[tab]}`;

const demoWithin = (tab: Tabs, name: string, listed: Listing): Demo =>
  ({tab, pageName: `${headingOf(tab)} · ${name}`, listed});

const tabOf = (tab: Tabs): Demo => ({tab, pageName: headingOf(tab), listed: demoTabListings[tab]});

const tabDemo = (pathname: string): Maybe<Demo> => demoTab.addressedAt(pathname).map(tabOf);

const segmentIn = (pathname: string): Maybe<string> =>
  maybe(pathname.startsWith(Paths.demos) ? pathname.slice(Paths.demos.length).split('/')[0] : undefined);

const matchTab = matchOn(Object.values(Tabs));

const tabIn = (pathname: string): Maybe<Tabs> => segmentIn(pathname).mBind(demoTab.fromSegment);

const shownAt = (pathname: string): Maybe<Demo> => tabIn(pathname).mBind(tab => matchTab(tab, {
  [Tabs.accordions]: (): Maybe<Demo> => accordionParts.shownAt(pathname).map(part =>
    demoWithin(Tabs.accordions, accordionParts.overviewOf(part).name, accordionPartListings[part])),
  [Tabs.zIndex]: (): Maybe<Demo> => zIndexParts.shownAt(pathname).map(part =>
    demoWithin(Tabs.zIndex, zIndexParts.overviewOf(part).name, zIndexPartListings[part])),
  [Tabs.dragAndDrop]: (): Maybe<Demo> => dragSortBook.shownAt(pathname).map(page =>
    demoWithin(Tabs.dragAndDrop, dragSortBook.pages[page].name, dragSortPartListings[page])),
  [Tabs.charts]: (): Maybe<Demo> => chartsBook.shownAt(pathname)
    .map(part => demoWithin(Tabs.charts, chartsBook.names[part], chartPartListings[part]))
    .or(() => maybe(oldChartPages.all.find(old => old === pathname)).map(() => tabOf(Tabs.charts))),
  [Tabs.tables]: (): Maybe<Demo> => tableTutorials.at(pathname)
    .map(tutorial => demoWithin(Tabs.tables, tableTutorials.nameOf(tutorial), tableTutorialListings[tutorial]))
    .or(() => tableParts.shownAt(pathname)
      .map(part => demoWithin(Tabs.tables, tableParts.overviewOf(part).name, tablePartListings[part])))
}).mBind(shownWithin => shownWithin.or(() => tabDemo(pathname))));

const addressOfPlace = (place: string): Maybe<string> => shownAt(place).map(() => place);

export const demoPages = {shownAt, addressOfPlace, headingOf};
