import {Move} from '../move';
import {Placement, Side} from '../pieces';

export type Standing = {readonly placed: Placement; readonly moves: readonly Move[]; readonly turn: Side};

export type GameStanding = Standing & {readonly over: boolean};
