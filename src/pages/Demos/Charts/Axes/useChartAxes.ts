import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ChartAxes} from './chartAxes';

export const useChartAxes = (): ChartAxes => maybe(useContext(ChartAxes)).either(axes => axes, () => {
  throw new Error('useChartAxes is read outside ChartAxes');
});
