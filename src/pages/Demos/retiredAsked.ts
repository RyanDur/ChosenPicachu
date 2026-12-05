import * as schema from 'schemawax';
import {maybe} from '@ryandur/sand';

const firstOfEach = (params: URLSearchParams): Record<string, string> => Object.fromEntries([...params].reverse());

export const retiredAsked = <T>(asks: schema.Decoder<T>, params: URLSearchParams, nothingAsked: T): T =>
  maybe(asks.decode(firstOfEach(params))).orElse(nothingAsked);
