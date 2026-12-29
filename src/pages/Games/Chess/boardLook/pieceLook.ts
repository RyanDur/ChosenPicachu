import {Side} from '@components/chess';
import './pieceLook.css';

const sideLook: Readonly<Record<Side, string>> = {white: 'white-piece', black: 'black-piece'};

export const pieceLook = {of: (side: Side): string => `chess-piece chess-type ${sideLook[side]}`};
