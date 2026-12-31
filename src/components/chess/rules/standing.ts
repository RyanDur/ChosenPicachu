import {Move} from '../move';
import {Board, Side} from '../pieces';

export type Standing = {readonly placed: Board; readonly moves: readonly Move[]; readonly turn: Side};

export type GameStanding = Standing & {readonly over: boolean};
