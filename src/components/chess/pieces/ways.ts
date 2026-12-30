import {Way} from '../squares';

const straight: readonly Way[] = ['left', 'right', 'up', 'down'];

const diagonal: readonly Way[] = ['upLeft', 'upRight', 'downLeft', 'downRight'];

const all: readonly Way[] = [...straight, ...diagonal];

export const ways = {straight, diagonal, all};
