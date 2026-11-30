import {createContext} from 'react';
import {Candle} from '../../Market';
import {CandleShape, VolumeShape} from './candle-shapes';

export type ShapedCandles = {
  candles: readonly Candle[];
  bodies: readonly CandleShape[];
  bars: readonly VolumeShape[];
  width: number;
  height: number;
  volumeHeight: number;
};

export const ShapedCandles = createContext<ShapedCandles>({
  candles: [], bodies: [], bars: [], width: 0, height: 0, volumeHeight: 0
});
