import {createContext} from 'react';
import {Drawing} from './hand-drawn';
import {DrawnCandles} from './hand-drawn-candles';
import {PressureDrawing} from './hand-drawn-pressure';
import {PieDrawing} from './hand-drawn-pie';

export type Drawings = {
  line: Drawing;
  candles: DrawnCandles;
  pressure: PressureDrawing;
  pie: PieDrawing;
};

export const ChartDrawings = createContext<Drawings | undefined>(undefined);
