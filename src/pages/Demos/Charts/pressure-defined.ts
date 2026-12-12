import {createPath} from 'react-router';
import {firstPart} from './first-part';

export const pressureDefinedAt = createPath(firstPart.building('pressure'));
