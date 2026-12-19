import {matchOn, maybe, Maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import type {Listing} from '@page';
import {accordionPartListings, accordionParts} from './Accordions/part-pages';
import {chartPartListings, chartsBook, oldChartPages} from './Charts';
import {demoTabListings} from './demo-tab-listings';
import {dragSortBook, dragSortPartListings} from './DragAndDrop';
import {tableParts, tablePartListings, tableTutorialListings, tableTutorials} from './Tables';
import {zIndexPartListings, zIndexParts} from './ZIndexDemo/part-pages';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';

export type Demo = {topic: DemoTopics; pageName: string; listed: Listing};

const headingOf = (topic: DemoTopics): string => `Demos ${demoTab.names[topic]}`;

const demoWithin = (topic: DemoTopics, name: string, listed: Listing): Demo =>
  ({topic, pageName: `${headingOf(topic)} · ${name}`, listed});

const tabOf = (topic: DemoTopics): Demo => ({topic, pageName: headingOf(topic), listed: demoTabListings[topic]});

const tabDemo = (pathname: string): Maybe<Demo> => demoTab.addressedAt(pathname).map(tabOf);

const tabIn = (pathname: string): Maybe<string> =>
  maybe(pathname.startsWith(Paths.demos) ? pathname.slice(Paths.demos.length).split('/')[0] : undefined);

const matchTopic = matchOn(Object.values(DemoTopics));

const topicIn = (pathname: string): Maybe<DemoTopics> => tabIn(pathname).mBind(demoTab.topicAt);

const shownAt = (pathname: string): Maybe<Demo> => topicIn(pathname).mBind(topic => matchTopic(topic, {
  [DemoTopics.accordions]: (): Maybe<Demo> => accordionParts.shownAt(pathname).map(part =>
    demoWithin(DemoTopics.accordions, accordionParts.told(part).name, accordionPartListings[part])),
  [DemoTopics.zIndex]: (): Maybe<Demo> => zIndexParts.shownAt(pathname).map(part =>
    demoWithin(DemoTopics.zIndex, zIndexParts.told(part).name, zIndexPartListings[part])),
  [DemoTopics.dragAndDrop]: (): Maybe<Demo> => dragSortBook.shownAt(pathname).map(page =>
    demoWithin(DemoTopics.dragAndDrop, dragSortBook.pages[page].name, dragSortPartListings[page])),
  [DemoTopics.charts]: (): Maybe<Demo> => chartsBook.shownAt(pathname)
    .map(part => demoWithin(DemoTopics.charts, chartsBook.names[part], chartPartListings[part]))
    .or(() => maybe(oldChartPages.all.find(old => old === pathname)).map(() => tabOf(DemoTopics.charts))),
  [DemoTopics.tables]: (): Maybe<Demo> => tableTutorials.at(pathname)
    .map(tutorial => demoWithin(DemoTopics.tables, tableTutorials.nameOf(tutorial), tableTutorialListings[tutorial]))
    .or(() => tableParts.shownAt(pathname)
      .map(part => demoWithin(DemoTopics.tables, tableParts.told(part).name, tablePartListings[part])))
}).mBind(shownWithin => shownWithin.or(() => tabDemo(pathname))));

const addressOfPlace = (place: string): Maybe<string> => shownAt(place).map(() => place);

export const demoPages = {shownAt, addressOfPlace, headingOf};
