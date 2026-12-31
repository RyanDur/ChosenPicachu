import {Maybe} from '@ryandur/sand';
import {PartBook, partBook} from '@pages/Demos/part/partBook';
import {partPages} from '@pages/Demos/part/partPages';
import {demoTab, Tabs} from '@pages/Demos/tab';
import {chartPartListings} from './chartPartListings';

export type ChartPage = keyof typeof chartPartListings;

type ChartPart = 'draw-the-chart' | ChartPage;

type ChartsBook = PartBook<ChartPart> & {readonly shownAt: (pathname: string) => Maybe<ChartPage>};

const pages = partPages.of(Tabs.charts, chartPartListings);

const says: Record<ChartPart, string> = {
  'draw-the-chart': 'A few closing prices become a line you read at a glance, with no charting library.',
  'open-a-socket': 'A live chart starts with a connection to the exchange, and nothing it sends is trusted until it ' +
    'has been checked.',
  'join-the-past': 'The trader arrives mid-session. The left of the chart happened before they came.',
  'group-trades-into-buckets':
    'Raw trades arrive too fast to draw. A chart needs one set of numbers for each bucket of time.',
  'the-workspace': 'The trader reads several charts of the same trades together, because each one answers a different ' +
    'question, and comes back to find them as they left them.'
};

const book = partBook.of<ChartPart>({
  tab: Tabs.charts,
  parts: {
    'draw-the-chart': {name: 'Draw the chart'},
    'open-a-socket': {name: 'Open a socket'},
    'join-the-past': {name: 'Join the past to the present'},
    'group-trades-into-buckets': {name: 'Group trades into buckets, and let the script set the numbers'},
    'the-workspace': {name: 'The workspace'}
  },
  entryOf: part => ({
    to: pages.has(part) ? pages.entryOf(part).to : demoTab.address(Tabs.charts),
    says: says[part]
  })
});

export const chartsBook: ChartsBook = {...book, shownAt: pages.shownAt};
