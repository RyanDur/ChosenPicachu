import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ChartAxes, ChartAxesContext} from './chartAxesContext';

export const useChartAxes = (): ChartAxes => maybe(useContext(ChartAxesContext)).either(axes => axes, () => {
  throw new Error('useChartAxes is read outside ChartAxesContext');
});
