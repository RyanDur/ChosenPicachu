import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ChartPart} from './charts-book';
import {TheChartPart} from './the-chart-part';

export const useTheChartPart = (): ChartPart => maybe(useContext(TheChartPart)).either(part => part, () => {
  throw new Error('useTheChartPart is read outside TheChartPart');
});
