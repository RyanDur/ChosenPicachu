import {NavigateOptions, useNavigate} from 'react-router';
import {has, maybe, not} from '@ryandur/sand';
import * as schema from 'schemawax';
import {useHydrated} from '@components';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';
import {addressQuery} from './address-query';
import {keepingThePlace} from './keeping-the-place';

const filterEmpty = (params: {[key: string]: string | number}): {[key: string]: string | number} =>
  Object.entries(params).reduce((kept, [key, value]) => has(value) ? {...kept, [key]: value} : kept, {});

const keptAndSet = (kept: [string, string][], params: {[key: string]: string | number}): URLSearchParams => {
  const written = new Map(Object.entries(filterEmpty(params)).map(([key, value]) => [key, String(value)]));
  const isFirstOf = (name: string, at: number): boolean => kept.findIndex(([key]) => key === name) === at;
  const replaced = kept.filter(([key], at) => not(written.has(key)) || isFirstOf(key, at))
    .map(([key, value]): [string, string] => [key, maybe(written.get(key)).orElse(value)]);
  const added = [...written.entries()].filter(([name]) => not(kept.some(([key]) => key === name)));
  return new URLSearchParams([...replaced, ...added]);
};

type ParamDecoders<T> = {[K in keyof T]: schema.Decoder<T[K]>};

type UpdateOptions = NavigateOptions & {
  without?: string[];
};

const decodeParams = <T>(decoders: ParamDecoders<T>, raw: Record<string, unknown>): Partial<T> => {
  const decoderByName = new Map(Object.entries<schema.Decoder<unknown>>(decoders));
  const accepted = Object.fromEntries(Object.entries(raw)
    .filter(([name, value]) => maybe(decoderByName.get(name)).map(decoder => decoder.is(value)).orElse(false)));
  return schema.object({optional: decoders}).forceDecode(accepted);
};

type Given<T, D> = Partial<T> & Required<Pick<T, keyof D & keyof T>>;

type SearchParamsObject<T extends {[key: string]: unknown}, D> = Given<T, D> & {
  updateSearchParams: (params: Partial<T>, options?: UpdateOptions) => void;
  removeSearchParams: (params: string[], options?: NavigateOptions) => void;
  searchFromShown: (params: Partial<T>) => string;
  searchFromAddress: (params: Partial<T>) => string;
  searchWithout: (params: string[]) => string;
};
type Params = {[key: string]: string | number};

export function useSearchParamsObject<T extends Params>(
  decoders: ParamDecoders<T>
): SearchParamsObject<T, Record<never, never>>;
export function useSearchParamsObject<T extends Params, D extends Partial<NoInfer<T>>>(
  decoders: ParamDecoders<T>,
  defaults: D
): SearchParamsObject<T, D>;
export function useSearchParamsObject<T extends Params>(
  decoders: ParamDecoders<T>,
  defaults: Partial<T> = {}
): SearchParamsObject<T, Record<never, never>> {
  const searchParams = useSearchParamsWithNewNames();
  const navigate = useNavigate();
  const shown = useHydrated() ? searchParams : new URLSearchParams();
  const given: Partial<T> = {...defaults, ...decodeParams(decoders, Object.fromEntries(shown.entries()))};

  const searchFromShown = (params = {}): string =>
    addressQuery.from({...Object.fromEntries(shown.entries()), ...filterEmpty(params)});

  const searchFromAddress = (params = {}): string =>
    addressQuery.from({...Object.fromEntries(searchParams.entries()), ...filterEmpty(params)});

  const without = (params: string[]): [string, string][] =>
    Array.from(searchParams.entries()).filter(([key]) => not(params.includes(key)));

  const searchWithout = (params: string[]): string => addressQuery.from(new URLSearchParams(without(params)));

  const removeSearchParams = (params: string[], options?: NavigateOptions) =>
    void navigate({search: searchWithout(params)}, {...keepingThePlace, ...options});

  const updateSearchParams = (params = {}, {without: dropped = [], ...options}: UpdateOptions = {}) =>
    void navigate({search: addressQuery.from(keptAndSet(without(dropped), params))},
      {...keepingThePlace, ...options});

  return {
    ...given,
    updateSearchParams,
    searchFromShown,
    searchFromAddress,
    searchWithout,
    removeSearchParams
  };
}
