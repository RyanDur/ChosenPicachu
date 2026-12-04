import {matchOn, Maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import type {Listing} from '@page';
import {accordionPartListings} from '@pages/Demos/Accordions/part-pages';
import {chartPartListings} from '@pages/Demos/Charts';
import {demoTabListings} from './demo-tab-listings';
import {dragSortPartListings} from '@pages/Demos/DragAndDrop';
import {tablePartListings, tableTutorialListings} from '@pages/Demos/Tables';
import {zIndexPartListings} from '@pages/Demos/ZIndexDemo/part-pages';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import {tableParts, tableTutorials} from './Tables';
import {accordionParts} from './Accordions/part-pages';
import {zIndexParts} from './ZIndexDemo/part-pages';
import {chartsBook} from './Charts';
import {dragSortBook} from './DragAndDrop';

export type Demo = {topic: DemoTopics; pageName: string; listed: Listing};

const headingOf = (topic: DemoTopics): string => `Demos ${demoTab.names[topic]}`;

const partDemo = (topic: DemoTopics, name: string, listed: Listing): Demo =>
  ({topic, pageName: `${headingOf(topic)} · ${name}`, listed});

const tabDemo = (pathname: string): Maybe<Demo> => demoTab.addressedAt(pathname)
  .map((topic): Demo => ({topic, pageName: headingOf(topic), listed: demoTabListings[topic]}));

const tabIn = (pathname: string): string | undefined =>
  pathname.startsWith(Paths.demos) ? pathname.slice(Paths.demos.length).split('/')[0] : undefined;

const matchTopic = matchOn(Object.values(DemoTopics));

const shownAt = (pathname: string): Maybe<Demo> => matchTopic(demoTab.topicAt(tabIn(pathname)).orNull(), {
  [DemoTopics.accordions]: () => accordionParts.shownAt(pathname).map(part =>
    partDemo(DemoTopics.accordions, accordionParts.told(part).name, accordionPartListings[part])),
  [DemoTopics.zIndex]: () => zIndexParts.shownAt(pathname).map(part =>
    partDemo(DemoTopics.zIndex, zIndexParts.told(part).name, zIndexPartListings[part])),
  [DemoTopics.dragAndDrop]: () => dragSortBook.shownAt(pathname).map(page =>
    partDemo(DemoTopics.dragAndDrop, dragSortBook.pages[page].name, dragSortPartListings[page])),
  [DemoTopics.charts]: () => chartsBook.shownAt(pathname).map(part =>
    partDemo(DemoTopics.charts, chartsBook.names[part], chartPartListings[part])),
  [DemoTopics.tables]: () => tableTutorials.at(pathname)
    .map(tutorial => partDemo(DemoTopics.tables, tableTutorials.nameOf(tutorial), tableTutorialListings[tutorial]))
    .or(() => tableParts.shownAt(pathname)
      .map(part => partDemo(DemoTopics.tables, tableParts.told(part).name, tablePartListings[part])))
}).mBind(part => part.or(() => tabDemo(pathname)));

export const demoPages = {shownAt, headingOf};
