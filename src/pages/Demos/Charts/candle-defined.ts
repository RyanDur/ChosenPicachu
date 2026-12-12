import {createPath} from 'react-router';
import {firstPart} from './first-part';

export const candleDefinedAt = createPath(firstPart.building('candles'));
