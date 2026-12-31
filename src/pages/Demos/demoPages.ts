import {matchOn, maybe, Maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import type {Listing} from '@page/Header';
import {accordionParts} from './Accordions/partPages';
import {oldChartPages} from './Charts/chosenChart';
import {chartsBook} from './Charts/partPages';
import {demoTabListings, Tabs, demoTab} from './tab';
import {dragSortBook} from './DragAndDrop/partPages';
import {tableParts, tableTutorials} from './Tables/partPages';
import {zIndexParts} from './ZIndex/partPages';
import {partListings} from './partListings';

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
    demoWithin(Tabs.accordions, accordionParts.overviewOf(part).name, partListings[Tabs.accordions][part])),
  [Tabs.zIndex]: (): Maybe<Demo> => zIndexParts.shownAt(pathname).map(part =>
    demoWithin(Tabs.zIndex, zIndexParts.overviewOf(part).name, partListings[Tabs.zIndex][part])),
  [Tabs.dragAndDrop]: (): Maybe<Demo> => dragSortBook.shownAt(pathname).map(page =>
    demoWithin(Tabs.dragAndDrop, dragSortBook.pages[page].name, partListings[Tabs.dragAndDrop][page])),
  [Tabs.charts]: (): Maybe<Demo> => chartsBook.shownAt(pathname)
    .map(part => demoWithin(Tabs.charts, chartsBook.names[part], partListings[Tabs.charts][part]))
    .or(() => maybe(oldChartPages.all.find(old => old === pathname)).map(() => tabOf(Tabs.charts))),
  [Tabs.tables]: (): Maybe<Demo> => tableTutorials.at(pathname)
    .map(tutorial => demoWithin(Tabs.tables, tableTutorials.nameOf(tutorial), partListings[Tabs.tables][tutorial]))
    .or(() => tableParts.shownAt(pathname)
      .map(part => demoWithin(Tabs.tables, tableParts.overviewOf(part).name, partListings[Tabs.tables][part])))
}).mBind(shownWithin => shownWithin.or(() => tabDemo(pathname))));

const addressOfPlace = (place: string): Maybe<string> => shownAt(place).map(() => place);

export const demoPages = {shownAt, addressOfPlace, headingOf};
