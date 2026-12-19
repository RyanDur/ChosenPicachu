import {empty} from '@ryandur/sand';

const ended = (words: string): string => empty(words) || words.endsWith('.') ? words : `${words}.`;

export const sentences = {ended};
