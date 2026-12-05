import {empty, has, not} from '@ryandur/sand';

type QueryParams = URLSearchParams | {[name: string]: string | number | undefined};

const pairsOf = (params: QueryParams): [string, string][] => params instanceof URLSearchParams
  ? [...params]
  : Object.entries(params).flatMap(([name, value]) => has(value) ? [[name, String(value)]] : []);

// RFC 3986 lets a query hold , : and / as they are; URLSearchParams escapes them anyway
const readable = (written: string): string => written.replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%2F/g, '/');

export const addressQuery = {
  from: (params: QueryParams): string => {
    const written = readable(new URLSearchParams(pairsOf(params)).toString());
    return empty(written) ? '' : `?${written}`;
  },
  without: (names: readonly string[], shown: URLSearchParams): URLSearchParams =>
    new URLSearchParams([...shown].filter(([name]) => not(names.includes(name)))),
  firstOfEach: (shown: URLSearchParams): Record<string, string> =>
    Object.fromEntries([...shown].filter(([name], at, pairs) => pairs.findIndex(([first]) => first === name) === at))
};
