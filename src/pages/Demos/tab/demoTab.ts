import {Maybe, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {Tabs} from './tabs';

const course = Object.values(Tabs);

const address = (tab: Tabs): string => `${Paths.demos}${tab}/`;

const isAddressOf = (pathname: string, tab: Tabs): boolean => pathname === address(tab);

const addressedAt = (pathname: string): Maybe<Tabs> =>
  maybe(course.find(tab => isAddressOf(pathname, tab)));

const currentAt = (pathname: string, tab: Tabs): 'page' | 'true' => isAddressOf(pathname, tab) ? 'page' : 'true';

const names: Record<Tabs, string> = {
  [Tabs.accordions]: 'Accordions',
  [Tabs.zIndex]: 'Z-index',
  [Tabs.dragAndDrop]: 'Drag sort',
  [Tabs.charts]: 'Charts',
  [Tabs.tables]: 'Tables'
};

const points: Record<Tabs, string> = {
  [Tabs.accordions]: 'HTML first, then CSS, and script only when needed',
  [Tabs.zIndex]: 'a bigger number isn’t the fix; the stacking context decides',
  [Tabs.dragAndDrop]: 'the browser’s own drag, and script for what it lacks',
  [Tabs.charts]: 'a chart is arithmetic over data the page already holds',
  [Tabs.tables]: 'the arrangement is the state, and the data never moves'
};

const previous = (tab: Tabs): Maybe<Tabs> => maybe(course[course.indexOf(tab) - 1]);

const next = (tab: Tabs): Maybe<Tabs> => maybe(course[course.indexOf(tab) + 1]);

const formerTabs: ReadonlyMap<string, Tabs> = new Map([['dragAndDrop', Tabs.dragAndDrop]]);

const fromSegment = (segment: string): Maybe<Tabs> =>
  maybe(course.find(tab => tab === segment));

const fromSaved = (tab = ''): Tabs =>
  maybe(formerTabs.get(tab)).either(former => former, () => fromSegment(tab).orElse(Tabs.accordions));

type DemoTab = {
  address: (tab: Tabs) => string;
  next: (tab: Tabs) => Maybe<Tabs>;
  previous: (tab: Tabs) => Maybe<Tabs>;
  addressedAt: (pathname: string) => Maybe<Tabs>;
  currentAt: (pathname: string, tab: Tabs) => 'page' | 'true';
  names: Record<Tabs, string>;
  points: Record<Tabs, string>;
  fromSegment: (segment: string) => Maybe<Tabs>;
  fromSaved: (tab?: string) => Tabs;
};

export const demoTab: DemoTab = {
  address, addressedAt, currentAt, names, next, points, previous, fromSegment, fromSaved
};
