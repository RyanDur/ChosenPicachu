import {Promoted} from './pieces';
import {Square} from './squares';

export type Move = {readonly from: Square; readonly to: Square; readonly becomes?: Promoted};
