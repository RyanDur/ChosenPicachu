import {createPath} from 'react-router';
import {firstPart} from '../../chosenChart';

export const pressureDefinedAt = createPath(firstPart.building('pressure'));
