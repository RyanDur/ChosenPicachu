import {FC} from 'react';
import {Ellipse} from './ellipse';
import {MotionKind} from '../drawnPage';
import {Ripple} from './Ripple';
import {Turn} from './Turn';

export const motions: Record<MotionKind, FC<Ellipse>> = {turning: Turn, rippling: Ripple};
