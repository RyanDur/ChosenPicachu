import {NavigateOptions, useNavigate} from 'react-router';
import {has, maybe, not} from '@ryandur/sand';
import * as schema from 'schemawax';
import {useHydrated} from '@components';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';
import {addressQuery} from './address-query';
import {keepingThePlace} from './keeping-the-place';

type Params = {[name: string]: string | number};

type Chosen = {[name: string]: string | number | undefined};

const keptAndSet = (kept: [string, string][], chosen: Chosen): URLSearchParams => {
  const written = new Map(Object.entries(chosen)
    .flatMap(([name, value]): [string, string][] => has(value) ? [[name, String(value)]] : []));
  const isFirstOf = (name: string, at: number): boolean => kept.findIndex(([key]) => key === name) === at;
  const replaced = kept.filter(([name], at) => not(written.has(name)) || isFirstOf(name, at))
    .map(([name, value]): [string, string] => [name, maybe(written.get(name)).orElse(value)]);
  const added = [...written.entries()].filter(([name]) => not(kept.some(([key]) => key === name)));
  return new URLSearchParams([...replaced, ...added]);
};

const firstOfEach = (shown: URLSearchParams): Record<string, string> => Object.fromEntries([...shown].reverse());

export type SearchParamDecoders<T> = {[K in keyof T]: schema.Decoder<T[K]>};

const decodedFrom = <T>(decoders: SearchParamDecoders<T>, shown: URLSearchParams): Partial<T> => {
  const decoderByName = new Map(Object.entries<schema.Decoder<unknown>>(decoders));
  const accepted = Object.fromEntries(Object.entries(firstOfEach(shown))
    .filter(([name, value]) => maybe(decoderByName.get(name)).map(decoder => decoder.is(value)).orElse(false)));
  return schema.object({optional: decoders}).forceDecode(accepted);
};

type KeepOptions = NavigateOptions & {
  without?: readonly string[];
};

type Given<T, D> = Partial<T> & Required<Pick<T, keyof D & keyof T>>;

export type DecodedSearchParams<T, D> = Given<T, D> & {
  keep: (chosen: Partial<T>, options?: KeepOptions) => void;
  drop: (names: readonly string[], options?: NavigateOptions) => void;
};

export function useDecodedSearchParams<T extends Params>(
  decoders: SearchParamDecoders<T>
): DecodedSearchParams<T, Record<never, never>>;
export function useDecodedSearchParams<T extends Params, D extends Partial<NoInfer<T>>>(
  decoders: SearchParamDecoders<T>,
  defaults: D
): DecodedSearchParams<T, D>;
export function useDecodedSearchParams<T extends Params>(
  decoders: SearchParamDecoders<T>,
  defaults: Partial<T> = {}
): DecodedSearchParams<T, Record<never, never>> {
  const searchParams = useSearchParamsWithNewNames();
  const navigate = useNavigate();
  const shown = useHydrated() ? searchParams : new URLSearchParams();
  const without = (names: readonly string[]): [string, string][] =>
    [...searchParams].filter(([name]) => not(names.includes(name)));
  const goTo = (search: URLSearchParams, options?: NavigateOptions) =>
    void navigate({search: addressQuery.from(search)}, {...keepingThePlace, ...options});

  return {
    ...defaults,
    ...decodedFrom(decoders, shown),
    keep: (chosen, {without: dropped = [], ...options} = {}) => goTo(keptAndSet(without(dropped), chosen), options),
    drop: (names, options) => goTo(new URLSearchParams(without(names)), options)
  };
}
