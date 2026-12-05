import {createContext} from 'react';
import {AxesChartKind} from '../chart-kinds';
import {AxisExtent} from './axisExtent';

export type ChartAxes = {
  kind: AxesChartKind;
  extent: AxisExtent;
  headroomMilliseconds: number;
  scaleText: (value: number) => string;
};

export const ChartAxes = createContext<ChartAxes | undefined>(undefined);
