import * as schema from 'schemawax';
import {maybe} from '@ryandur/sand';

type FirstAsked = {
  readonly decodedBy: <T>(asks: schema.Decoder<T>, params: URLSearchParams, nothingAsked: T) => T;
};

const firstOfEach = (params: URLSearchParams): Record<string, string> => Object.fromEntries([...params].reverse());

export const firstAsked: FirstAsked = {
  decodedBy: (asks, params, nothingAsked) => maybe(asks.decode(firstOfEach(params))).orElse(nothingAsked)
};
