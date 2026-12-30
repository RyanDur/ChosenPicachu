import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ChartDrawings, ChartDrawingsContext} from './chartDrawingsContext';

export const useChartDrawings = (): ChartDrawings =>
  maybe(useContext(ChartDrawingsContext)).either(drawings => drawings, () => {
    throw new Error('useChartDrawings is read outside ChartDrawingsContext');
  });
