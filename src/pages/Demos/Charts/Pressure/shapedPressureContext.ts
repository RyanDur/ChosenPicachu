import {createContext} from 'react';
import {PressureBucket, PressureShape} from './pressureShapes';

export type ShapedPressure = {
  pressures: readonly PressureBucket[];
  bars: readonly PressureShape[];
  drawingWidth: number;
  drawingHeight: number;
};

export const ShapedPressureContext = createContext<ShapedPressure>(
  {pressures: [], bars: [], drawingWidth: 0, drawingHeight: 0});
