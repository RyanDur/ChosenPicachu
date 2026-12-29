import {maybe, not} from '@ryandur/sand';

export type RenamedNames = ReadonlyMap<string, string>;

const appliedTo = (shown: URLSearchParams, renamed: RenamedNames): URLSearchParams => {
  const newNameOf = (name: string): string => maybe(renamed.get(name)).orElse(name);
  const stillChosen = [...shown].filter(([name]) => not(renamed.has(name) && shown.has(newNameOf(name))));
  return new URLSearchParams(stillChosen.map(([name, value]) => [newNameOf(name), value]));
};

const foundIn = (shown: URLSearchParams, renamed: RenamedNames): boolean =>
  [...shown.keys()].some(name => renamed.has(name));

export const renamedNames = {
  appliedTo,
  foundIn
};
