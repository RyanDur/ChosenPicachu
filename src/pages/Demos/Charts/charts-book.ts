import {maybe, Maybe} from '@ryandur/sand';
import {generatePath} from 'react-router';
import {Paths} from '@navigation';
import {chartKinds} from './chart-kinds';
import {ChartKind} from '../ReaderSettings';

const drawTheChart = 'draw-the-chart' as const;

export type ChartPart = typeof drawTheChart | ChartKind;

const all: readonly ChartPart[] = [drawTheChart, ...chartKinds.all];

type Told = {
  says: string;
  minutes: number;
};

const names: Record<ChartPart, string> = {[drawTheChart]: 'Draw the chart', ...chartKinds.names};

const told: Record<ChartPart, Told> = {
  [drawTheChart]: {says: 'A few closing prices become a line you read at a glance, with no charting library.', minutes: 4},
  ...chartKinds.told
};

const previous = (part: ChartPart): Maybe<ChartPart> => maybe(all[all.indexOf(part) - 1]);

const next = (part: ChartPart): Maybe<ChartPart> => maybe(all[all.indexOf(part) + 1]);

const ordinalOf = (part: ChartPart): number => all.indexOf(part) + 1;

const numbered = (part: ChartPart): string => `${ordinalOf(part)}. ${names[part]}`;

// generatePath drops the route's trailing slash, and the prerendered pages live at the slashed address.
const address = (part: ChartPart): string => `${generatePath(Paths.chartTutorial, {part})}/`;

const shownAt = (pathname: string): Maybe<ChartPart> => maybe(all.find(part => pathname === address(part)));

export const chartsBook = {drawTheChart, all, names, told, address, shownAt, previous, next, ordinalOf, numbered};
