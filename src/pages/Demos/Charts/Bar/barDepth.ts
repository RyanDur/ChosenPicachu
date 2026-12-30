import {Place} from './shapes';

const across = 1;
const down = 1.5;

const walled = (face: Place): Place => ({...face, x: face.x + across, foot: face.foot + down});

export const barDepth = {across, down, walled};
