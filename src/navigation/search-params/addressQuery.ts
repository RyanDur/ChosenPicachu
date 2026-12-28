import {empty, has, not} from '@ryandur/sand';

export type Choices = {[name: string]: string | number | undefined};

type Pair = [string, string];

const pairsOf = (choices: Choices): Pair[] =>
  Object.entries(choices).flatMap(([name, value]): Pair[] => has(value) ? [[name, String(value)]] : []);

const firstOfItsName = ([name]: Pair, at: number, pairs: readonly Pair[]): boolean =>
  pairs.findIndex(([first]) => first === name) === at;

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
  firstOfItsName,
  without: (names: readonly string[], shown: URLSearchParams): URLSearchParams =>
    new URLSearchParams([...shown].filter(([name]) => not(names.includes(name)))),
  firstOfEach: (shown: URLSearchParams): Record<string, string> =>
    Object.fromEntries([...shown].filter(firstOfItsName))
};
