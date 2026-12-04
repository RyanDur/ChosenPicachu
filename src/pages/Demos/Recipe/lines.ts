import {maybe} from '@ryandur/sand';
import {Line} from './sample';

const fromTheExhibit = ({from, ...line}: Line): Line =>
  maybe(from).map((origin): Line => ({...line, from: {...origin, kind: 'exhibit'}})).orElse(line);

const indexOfLineHolding = (carved: readonly Line[], anchor: string): number => {
  const at = carved.findIndex(({text}) => text.includes(anchor));
  if (at < 0) {
    throw new Error(`no carved line holds "${anchor}"`);
  }
  return at;
};

const markedAt = (carved: readonly Line[], anchor: string): Line[] => {
  const at = indexOfLineHolding(carved, anchor);
  return carved.map((line, index) => index === at ? {...line, marked: true} : line);
};

const numbered = (carved: readonly Line[], anchor: string, noteNumbers: readonly number[]): Line[] => {
  const at = indexOfLineHolding(carved, anchor);
  return carved.map((line, index) => index === at ? {...line, marked: true, noteNumbers} : line);
};

type Lines = {
  plain: (text: string) => Line;
  blank: Line;
  aside: (text: string) => Line;
  marked: (shown: readonly Line[]) => Line[];
  indexOfLineHolding: (carved: readonly Line[], anchor: string) => number;
  markedAt: (carved: readonly Line[], anchor: string) => Line[];
  numbered: (carved: readonly Line[], anchor: string, noteNumbers: readonly number[]) => Line[];
  fromTheExhibit: (carved: readonly Line[]) => Line[];
};

export const lines: Lines = {
  plain: text => ({text}),
  blank: {text: ' '},
  aside: text => ({text, dim: true}),
  marked: shown => shown.map(line => ({...line, marked: true})),
  indexOfLineHolding,
  markedAt,
  numbered,
  fromTheExhibit: carved => carved.map(fromTheExhibit)
};
