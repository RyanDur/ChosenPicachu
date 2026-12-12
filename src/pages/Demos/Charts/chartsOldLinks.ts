import {generatePath} from 'react-router';
import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {ChartKind} from '../ReaderSettings';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {chartKinds} from './chart-kinds';
import {firstPartBuilding} from './first-part-building';

const oldPageOf = (kind: ChartKind): string => `${generatePath(Paths.chartTutorial, {part: kind})}/`;

export const chartsOldLinks: Mover = {
  movedFrom: pathname => maybe(chartKinds.all.find(kind => pathname === oldPageOf(kind))).map(firstPartBuilding),
  retired: retiring({})
};
