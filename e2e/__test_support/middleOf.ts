import type {Box} from './box';
import type {Point} from './point';

export const middleOf = ({x, y, width, height}: Box): Point => ({x: x + width / 2, y: y + height / 2});
