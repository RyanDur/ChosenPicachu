import * as schema from 'schemawax';

const all = ['plain', 'draggable'] as const;

export type EachItem = typeof all[number];

export const eachItem = {all, param: schema.literalUnion(...all)};
