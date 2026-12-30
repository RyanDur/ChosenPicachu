import {matchOn} from '@ryandur/sand';
import {MotionKind} from '../drawnPage';

export const matchMotion = matchOn<MotionKind>(['turning', 'rippling']);
