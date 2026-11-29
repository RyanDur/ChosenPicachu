import {maybe} from '@ryandur/sand';
import {Line} from './sample';

const fromTheExhibit = ({from, ...line}: Line): Line =>
  maybe(from).map((origin): Line => ({...line, from: {...origin, kind: 'exhibit'}})).orElse(line);

const numbered = (carved: readonly Line[], anchor: string, noteNumbers: readonly number[]): Line[] => {
  const at = carved.findIndex(({text}) => text.includes(anchor));
  if (at < 0) {
    throw new Error(`no line to number at "${anchor}"`);
  }
  return carved.map((line, index) => index === at ? {...line, marked: true, noteNumbers} : line);
};

type Lines = {
  plain: (text: string) => Line;
  blank: Line;
  aside: (text: string) => Line;
  marked: (shown: readonly Line[]) => Line[];
  numbered: (carved: readonly Line[], anchor: string, noteNumbers: readonly number[]) => Line[];
  fromTheExhibit: (carved: readonly Line[]) => Line[];
};

export const lines: Lines = {
  plain: text => ({text}),
  blank: {text: ' '},
  aside: text => ({text, dim: true}),
  marked: shown => shown.map(line => ({...line, marked: true})),
  numbered,
  fromTheExhibit: carved => carved.map(fromTheExhibit)
};
