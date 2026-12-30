import {createContext} from 'react';
import {LineDrawing} from './handDrawnLine';
import {CandlesDrawing} from './handDrawnCandles';
import {PressureDrawing} from './handDrawnPressure';
import {PieDrawing} from './handDrawnPie';

export type ChartDrawings = {
  line: LineDrawing;
  candles: CandlesDrawing;
  pressure: PressureDrawing;
  pie: PieDrawing;
};

export const ChartDrawingsContext = createContext<ChartDrawings | undefined>(undefined);
