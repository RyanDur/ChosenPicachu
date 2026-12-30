import {createPath} from 'react-router';
import {firstPart} from '../../chosenChart';

export const pressureDefinitionAddress = createPath(firstPart.building('pressure'));
