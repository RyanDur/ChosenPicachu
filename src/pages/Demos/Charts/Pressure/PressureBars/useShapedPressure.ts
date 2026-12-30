import {useContext} from 'react';
import {ShapedPressure, ShapedPressureContext} from '../shapedPressureContext';

export const useShapedPressure = (): ShapedPressure => useContext(ShapedPressureContext);
