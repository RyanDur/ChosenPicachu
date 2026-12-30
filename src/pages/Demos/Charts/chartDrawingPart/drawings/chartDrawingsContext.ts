import {createContext} from 'react';
import {Drawing} from './handDrawnLine';
import {CandlesDrawing} from './handDrawnCandles';
import {PressureDrawing} from './handDrawnPressure';
import {PieDrawing} from './handDrawnPie';

export type ChartDrawings = {
  line: Drawing;
  candles: CandlesDrawing;
  pressure: PressureDrawing;
  pie: PieDrawing;
};

export const ChartDrawingsContext = createContext<ChartDrawings | undefined>(undefined);
