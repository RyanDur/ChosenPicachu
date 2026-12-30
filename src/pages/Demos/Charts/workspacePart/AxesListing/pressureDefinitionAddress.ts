import {createPath} from 'react-router';
import {drawingPartAddress} from '../../chosenChart';

export const pressureDefinitionAddress = createPath(drawingPartAddress.of('pressure'));
