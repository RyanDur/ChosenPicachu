import {Maybe} from '@ryandur/sand';
import type {Listing} from '@page';
import names from '@navigation/names.json';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import {tableParts, tableTutorials} from './Tables';
import {accordionParts} from './Accordions/part-pages';
import {zIndexParts} from './ZIndexDemo/part-pages';
import {chartsBook} from './Charts';
import {dragSortBook} from './DragAndDrop/drag-sort-book';

export type Demo = {topic: DemoTopics; pageName: string; listed: Listing};

const headingOf = (topic: DemoTopics): string => `Demos ${demoTab.names[topic]}`;

const shownAt = (pathname: string): Maybe<Demo> => tableTutorials.at(pathname)
  .map((tutorial): Demo => ({
    topic: DemoTopics.tables,
    pageName: `${headingOf(DemoTopics.tables)} · ${tableTutorials.nameOf(tutorial)}`,
    listed: names.tables[tutorial]
  }))
  .or(() => tableParts.shownAt(pathname).map((part): Demo => ({
    topic: DemoTopics.tables,
    pageName: `${headingOf(DemoTopics.tables)} · ${tableParts.told(part).name}`,
    listed: names.tableParts[part]
  })))
  .or(() => accordionParts.shownAt(pathname).map((part): Demo => ({
    topic: DemoTopics.accordions,
    pageName: `${headingOf(DemoTopics.accordions)} · ${accordionParts.told(part).name}`,
    listed: names.accordions[part]
  })))
  .or(() => zIndexParts.shownAt(pathname).map((part): Demo => ({
    topic: DemoTopics.zIndex,
    pageName: `${headingOf(DemoTopics.zIndex)} · ${zIndexParts.told(part).name}`,
    listed: names['z-index'][part]
  })))
  .or(() => dragSortBook.shownAt(pathname).map((page): Demo => ({
    topic: DemoTopics.dragAndDrop,
    pageName: `${headingOf(DemoTopics.dragAndDrop)} · ${dragSortBook.pages[page].name}`,
    listed: names['drag-and-drop'][page]
  })))
  .or(() => chartsBook.shownAt(pathname).map((part): Demo => ({
    topic: DemoTopics.charts,
    pageName: `${headingOf(DemoTopics.charts)} · ${chartsBook.names[part]}`,
    listed: names.charts[part]
  })))
  .or(() => demoTab.addressedAt(pathname)
    .map((topic): Demo => ({topic, pageName: headingOf(topic), listed: names.demos[topic]})));

export const demoPages = {shownAt, headingOf};
