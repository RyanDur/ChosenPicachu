import {empty} from '@ryandur/sand';

const asASentence = (words: string): string => words.endsWith('.') ? words : `${words}.`;

const joined = (first: string, second: string): string => {
  if (empty(first)) return second;
  return empty(second) ? first : `${asASentence(first)} ${second}`;
};

export const sentences = {joined};
