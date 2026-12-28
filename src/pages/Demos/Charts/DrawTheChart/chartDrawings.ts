import {createContext} from 'react';
import {Drawing} from './handDrawn';
import {CandlesDrawing} from './handDrawnCandles';
import {PressureDrawing} from './handDrawnPressure';
import {PieDrawing} from './handDrawnPie';

export type Drawings = {
  line: Drawing;
  candles: CandlesDrawing;
  pressure: PressureDrawing;
  pie: PieDrawing;
};

export const ChartDrawings = createContext<Drawings | undefined>(undefined);
