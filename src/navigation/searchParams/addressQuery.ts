import {empty, has, maybe, not} from '@ryandur/sand';

export type Choices = {[name: string]: string | number | undefined};

type Pair = [string, string];

const pairsOf = (choices: Choices): Pair[] =>
  Object.entries(choices).flatMap(([name, value]): Pair[] => has(value) ? [[name, String(value)]] : []);

const firstOfItsName = ([name]: Pair, at: number, pairs: readonly Pair[]): boolean =>
  pairs.findIndex(([first]) => first === name) === at;

const without = (names: readonly string[], shown: URLSearchParams): URLSearchParams =>
  new URLSearchParams([...shown].filter(([name]) => not(names.includes(name))));

const setInPlace = (shown: URLSearchParams, chosen: readonly Pair[], leaving: readonly string[]): URLSearchParams => {
  const written = new Map(chosen);
  const keptInItsPlace = (pair: Pair, at: number, pairs: readonly Pair[]): boolean =>
    not(written.has(pair[0])) || firstOfItsName(pair, at, pairs);
  const kept = without(leaving.filter(name => not(written.has(name))), shown);
  const replaced = [...kept].filter(keptInItsPlace)
    .map(([name, value]): Pair => [name, maybe(written.get(name)).orElse(value)]);
  const added = [...written].filter(([name]) => not(kept.has(name)));
  return new URLSearchParams([...replaced, ...added]);
};

// RFC 3986 lets a query hold , : and / as they are; URLSearchParams escapes them anyway
const readable = (written: string): string => written.replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%2F/g, '/');

const fromParams = (params: URLSearchParams): string => {
  const written = readable(params.toString());
  return empty(written) ? '' : `?${written}`;
};

const fromChoices = (choices: Choices): string => fromParams(new URLSearchParams(pairsOf(choices)));

export const addressQuery = {
  fromParams,
  fromChoices,
  pairsOf,
  setInPlace,
  without,
  firstOfEach: (shown: URLSearchParams): Record<string, string> =>
    Object.fromEntries([...shown].filter(firstOfItsName))
};
