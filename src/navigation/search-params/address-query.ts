import {empty, has} from '@ryandur/sand';

type Values = URLSearchParams | {[name: string]: string | number | undefined};

const pairsOf = (values: Values): [string, string][] => values instanceof URLSearchParams
  ? [...values]
  : Object.entries(values).flatMap(([name, value]) => has(value) ? [[name, String(value)]] : []);

// RFC 3986 lets a query hold , and : as they are; URLSearchParams escapes them anyway
const readable = (written: string): string => written.replace(/%2C/g, ',').replace(/%3A/g, ':');

export const addressQuery = {
  from: (values: Values): string => {
    const written = readable(new URLSearchParams(pairsOf(values)).toString());
    return empty(written) ? '' : `?${written}`;
  }
};
