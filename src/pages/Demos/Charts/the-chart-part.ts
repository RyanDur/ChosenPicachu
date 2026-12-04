import {createContext} from 'react';
import {ChartPart} from './charts-book';

export const TheChartPart = createContext<ChartPart | undefined>(undefined);
