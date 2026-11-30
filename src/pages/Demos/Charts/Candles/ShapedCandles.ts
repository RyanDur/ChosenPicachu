import {createContext} from 'react';
import {Candle} from '../../Market';
import {CandleShape, VolumeShape} from './candle-shapes';

export type ShapedCandles = {
  candles: readonly Candle[];
  bodies: readonly CandleShape[];
  volumes: readonly VolumeShape[];
  drawingWidth: number;
  candlesHeight: number;
  volumeHeight: number;
};

export const ShapedCandles = createContext<ShapedCandles>({
  candles: [], bodies: [], volumes: [], drawingWidth: 0, candlesHeight: 0, volumeHeight: 0
});
