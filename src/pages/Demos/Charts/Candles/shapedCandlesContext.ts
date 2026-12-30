import {createContext} from 'react';
import {Candle} from '@components/market/candles';
import {CandleShape, VolumeShape} from './candleShapes';

export type ShapedCandles = {
  candles: readonly Candle[];
  bodies: readonly CandleShape[];
  volumes: readonly VolumeShape[];
  drawingWidth: number;
  candlesHeight: number;
  volumeHeight: number;
};

export const ShapedCandlesContext = createContext<ShapedCandles>({
  candles: [], bodies: [], volumes: [], drawingWidth: 0, candlesHeight: 0, volumeHeight: 0
});
