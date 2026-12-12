import {maybe, Maybe} from '@ryandur/sand';
import {generatePath} from 'react-router';
import {Paths} from '@navigation';
import {chartKinds} from './chart-kinds';
import {ChartKind} from '../ReaderSettings';

const drawTheChart = 'draw-the-chart' as const;
const openASocket = 'open-a-socket' as const;
const joinThePast = 'join-the-past' as const;
const groupTradesIntoBuckets = 'group-trades-into-buckets' as const;
const theWorkspace = 'the-workspace' as const;

export type ChartPart =
  | typeof drawTheChart | typeof openASocket | typeof joinThePast | typeof groupTradesIntoBuckets | ChartKind
  | typeof theWorkspace;

const all: readonly ChartPart[] =
  [drawTheChart, openASocket, joinThePast, groupTradesIntoBuckets, theWorkspace, ...chartKinds.all];

type Told = {
  says: string;
  minutes: number;
};

const names: Record<ChartPart, string> = {
  [drawTheChart]: 'Draw the chart',
  [openASocket]: 'Open a socket',
  [joinThePast]: 'Join the past to the present',
  [groupTradesIntoBuckets]: 'Group trades into buckets, and let the script set the numbers',
  ...chartKinds.names,
  [theWorkspace]: 'The workspace'
};

const told: Record<ChartPart, Told> = {
  [drawTheChart]: {says: 'A few closing prices become a line you read at a glance, with no charting library.', minutes: 5},
  [openASocket]: {
    says: 'A live chart starts with a connection to the exchange, and nothing it sends is trusted until it has been '
      + 'checked.',
    minutes: 5
  },
  [joinThePast]: {
    says: 'The trader arrives mid-session. The left of the chart happened before they came.',
    minutes: 6
  },
  [groupTradesIntoBuckets]: {
    says: 'Raw trades arrive too fast to draw. A chart needs one set of numbers for each bucket of time.',
    minutes: 5
  },
  ...chartKinds.told,
  [theWorkspace]: {
    says: 'The trader reads several charts of the same trades together, because each one answers a different '
      + 'question, and comes back to find them as they left them.',
    minutes: 10
  }
};

const previous = (part: ChartPart): Maybe<ChartPart> => maybe(all[all.indexOf(part) - 1]);

const next = (part: ChartPart): Maybe<ChartPart> => maybe(all[all.indexOf(part) + 1]);

const ordinalOf = (part: ChartPart): number => all.indexOf(part) + 1;

const numbered = (part: ChartPart): string => `${ordinalOf(part)}. ${names[part]}`;

// generatePath drops the route's trailing slash, and the prerendered pages live at the slashed address.
const address = (part: ChartPart): string => `${generatePath(Paths.chartTutorial, {part})}/`;

const shownAt = (pathname: string): Maybe<ChartPart> => maybe(all.find(part => pathname === address(part)));

export const chartsBook = {
  drawTheChart, openASocket, joinThePast, groupTradesIntoBuckets, theWorkspace, all, names, told, address, shownAt,
  previous, next, ordinalOf, numbered
};
