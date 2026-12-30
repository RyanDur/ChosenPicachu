import {maybe, Maybe} from '@ryandur/sand';
import {demoTab, Tabs} from '@pages/Demos/tab';

const chartDrawingPart = 'draw-the-chart' as const;
const tradeSocketPart = 'open-a-socket' as const;
const tradeHistoryPart = 'join-the-past' as const;
const tradeBucketsPart = 'group-trades-into-buckets' as const;
const workspacePart = 'the-workspace' as const;

export type ChartPage =
  typeof tradeSocketPart | typeof tradeHistoryPart | typeof tradeBucketsPart | typeof workspacePart;

export type ChartPart = typeof chartDrawingPart | ChartPage;

const pages: readonly ChartPage[] = [tradeSocketPart, tradeHistoryPart, tradeBucketsPart, workspacePart];

const all: readonly ChartPart[] = [chartDrawingPart, ...pages];

type PartOverview = {
  says: string;
};

const names: Record<ChartPart, string> = {
  [chartDrawingPart]: 'Draw the chart',
  [tradeSocketPart]: 'Open a socket',
  [tradeHistoryPart]: 'Join the past to the present',
  [tradeBucketsPart]: 'Group trades into buckets, and let the script set the numbers',
  [workspacePart]: 'The workspace'
};

const overviews: Record<ChartPart, PartOverview> = {
  [chartDrawingPart]: {says: 'A few closing prices become a line you read at a glance, with no charting library.'},
  [tradeSocketPart]: {
    says: 'A live chart starts with a connection to the exchange, and nothing it sends is trusted until it has been '
      + 'checked.'
  },
  [tradeHistoryPart]: {
    says: 'The trader arrives mid-session. The left of the chart happened before they came.'
  },
  [tradeBucketsPart]: {
    says: 'Raw trades arrive too fast to draw. A chart needs one set of numbers for each bucket of time.'
  },
  [workspacePart]: {
    says: 'The trader reads several charts of the same trades together, because each one answers a different '
      + 'question, and comes back to find them as they left them.'
  }
};

const previous = (part: ChartPart): Maybe<ChartPart> => maybe(all[all.indexOf(part) - 1]);

const next = (part: ChartPart): Maybe<ChartPart> => maybe(all[all.indexOf(part) + 1]);

const ordinalOf = (part: ChartPart): number => all.indexOf(part) + 1;

const numbered = (part: ChartPart): string => `${ordinalOf(part)}. ${names[part]}`;

const tabAddress = demoTab.address(Tabs.charts);

const addresses: Record<ChartPart, string> = {
  [chartDrawingPart]: tabAddress,
  [tradeSocketPart]: `${tabAddress}${tradeSocketPart}/`,
  [tradeHistoryPart]: `${tabAddress}${tradeHistoryPart}/`,
  [tradeBucketsPart]: `${tabAddress}${tradeBucketsPart}/`,
  [workspacePart]: `${tabAddress}${workspacePart}/`
};

const address = (part: ChartPart): string => addresses[part];

const shownAt = (pathname: string): Maybe<ChartPage> => maybe(pages.find(page => pathname === address(page)));

export const chartsBook = {
  chartDrawingPart, tradeSocketPart, tradeHistoryPart, tradeBucketsPart, workspacePart, all, names, overviews,
  address, shownAt, previous, next, ordinalOf, numbered
};
