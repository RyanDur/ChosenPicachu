import {createContext} from 'react';
import {maybe, not} from '@ryandur/sand';

type Renamed = ReadonlyMap<string, string>;

const withNewNames = (shown: URLSearchParams, renamed: Renamed): URLSearchParams => {
  const newNameOf = (name: string): string => maybe(renamed.get(name)).orElse(name);
  const stillChosen = [...shown].filter(([name]) => not(renamed.has(name) && shown.has(newNameOf(name))));
  return new URLSearchParams(stillChosen.map(([name, value]) => [newNameOf(name), value]));
};

const holdsAnOldName = (shown: URLSearchParams, renamed: Renamed): boolean =>
  [...shown.keys()].some(name => renamed.has(name));

export const renamedNames = {
  Given: createContext<Renamed>(new Map()),
  withNewNames,
  holdsAnOldName
};
