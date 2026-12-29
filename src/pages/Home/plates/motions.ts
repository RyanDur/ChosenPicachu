import {FC} from 'react';
import {Ellipse} from './ellipse';
import {MotionKind} from './drawnPage';
import {Rippling} from './Rippling';
import {Turning} from './Turning';

export const motions: Record<MotionKind, FC<Ellipse>> = {turning: Turning, rippling: Rippling};
