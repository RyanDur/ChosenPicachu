import {createPath} from 'react-router';
import {firstPart} from '../chosenChart';

export const candleDefinedAt = createPath(firstPart.building('candles'));
