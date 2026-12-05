import {createContext} from 'react';
import {money} from '../../Market';
import {AxesChartKind} from '../chart-kinds';
import {AxisExtent, axisExtent} from './axisExtent';

export type ChartAxes = {
  kind: AxesChartKind;
  extent: AxisExtent;
  headroomMilliseconds: number;
  scaleText: (value: number) => string;
};

export const ChartAxes = createContext<ChartAxes>({
  kind: 'price', extent: axisExtent.of([], 0, 0), headroomMilliseconds: 0, scaleText: money.wholeDollars
});
