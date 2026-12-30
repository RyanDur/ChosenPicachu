import {createPath} from 'react-router';
import {drawingPartAddress} from '../chosenChart';

export const candleDefinitionAddress = createPath(drawingPartAddress.of('candles'));
