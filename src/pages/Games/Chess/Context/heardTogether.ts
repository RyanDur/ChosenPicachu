import {empty} from '@ryandur/sand';

const asASentence = (words: string): string => words.endsWith('.') ? words : `${words}.`;

export const heardTogether = (first: string, second: string): string => {
  if (empty(first)) return second;
  return empty(second) ? first : `${asASentence(first)} ${second}`;
};
