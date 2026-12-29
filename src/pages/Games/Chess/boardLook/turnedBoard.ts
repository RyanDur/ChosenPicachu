import {Side} from '@components/chess';

const looks: Readonly<Record<Side, string>> = {white: 'white-at-the-bottom', black: 'black-at-the-bottom'};

export const turnedBoard = {withAtTheBottom: (side: Side): string => looks[side]};
