import {createContext} from 'react';
import {AxesChartKind} from '../chartKinds';
import {AxisExtent} from './axisExtent';

export type ChartAxes = {
  kind: AxesChartKind;
  extent: AxisExtent;
  headroomMilliseconds: number;
  scaleText: (value: number) => string;
};

export const ChartAxesContext = createContext<ChartAxes | undefined>(undefined);
