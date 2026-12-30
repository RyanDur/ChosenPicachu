import {empty} from '@ryandur/sand';

const asASentence = (words: string): string => words.endsWith('.') ? words : `${words}.`;

const of = (first: string, second: string): string => {
  if (empty(first)) return second;
  return empty(second) ? first : `${asASentence(first)} ${second}`;
};

export const joinedSentences = {of};
