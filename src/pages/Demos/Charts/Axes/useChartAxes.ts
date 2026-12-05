import {useContext} from 'react';
import {ChartAxes} from './ChartAxes';

export const useChartAxes = (): ChartAxes => useContext(ChartAxes);
