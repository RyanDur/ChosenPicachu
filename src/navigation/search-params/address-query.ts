import {empty, has, not} from '@ryandur/sand';

type Choices = {[name: string]: string | number | undefined};

// RFC 3986 lets a query hold , : and / as they are; URLSearchParams escapes them anyway
const readable = (written: string): string => written.replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%2F/g, '/');

const fromParams = (params: URLSearchParams): string => {
  const written = readable(params.toString());
  return empty(written) ? '' : `?${written}`;
};

const fromChoices = (choices: Choices): string => fromParams(new URLSearchParams(
  Object.entries(choices).flatMap(([name, value]): [string, string][] => has(value) ? [[name, String(value)]] : [])));

export const addressQuery = {
  fromParams,
  fromChoices,
  without: (names: readonly string[], shown: URLSearchParams): URLSearchParams =>
    new URLSearchParams([...shown].filter(([name]) => not(names.includes(name)))),
  firstOfEach: (shown: URLSearchParams): Record<string, string> =>
    Object.fromEntries([...shown].filter(([name], at, pairs) => pairs.findIndex(([first]) => first === name) === at))
};
