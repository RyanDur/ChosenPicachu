import {useContext} from 'react';
import {ShapedPie, ShapedPieContext} from '../shapedPieContext';

export const useShapedPie = (): ShapedPie => useContext(ShapedPieContext);
