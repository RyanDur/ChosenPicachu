import {Side} from './model';

const looks: Readonly<Record<Side, string>> = {white: 'white-at-the-bottom', black: 'black-at-the-bottom'};

export const turnedBoard = {withAtTheBottom: (side: Side): string => looks[side]};
