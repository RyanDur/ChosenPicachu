import {createContext} from 'react';
import {PressureBucket, PressureShape} from './pressure-shapes';

export type ShapedPressure = {
  pressures: readonly PressureBucket[];
  bars: readonly PressureShape[];
  drawingWidth: number;
  drawingHeight: number;
};

export const ShapedPressure = createContext<ShapedPressure>(
  {pressures: [], bars: [], drawingWidth: 0, drawingHeight: 0});
