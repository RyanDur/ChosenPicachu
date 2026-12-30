import {useContext} from 'react';
import {ShapedCandles, ShapedCandlesContext} from '../shapedCandlesContext';

export const useShapedCandles = (): ShapedCandles => useContext(ShapedCandlesContext);
