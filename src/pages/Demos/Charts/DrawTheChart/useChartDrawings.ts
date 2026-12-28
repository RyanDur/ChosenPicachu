import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ChartDrawings, Drawings} from './chartDrawings';

export const useChartDrawings = (): Drawings => maybe(useContext(ChartDrawings)).either(drawings => drawings, () => {
  throw new Error('useChartDrawings is read outside ChartDrawings');
});
