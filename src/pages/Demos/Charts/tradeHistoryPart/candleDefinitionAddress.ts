import {createPath} from 'react-router';
import {firstPart} from '../chosenChart';

export const candleDefinitionAddress = createPath(firstPart.building('candles'));
