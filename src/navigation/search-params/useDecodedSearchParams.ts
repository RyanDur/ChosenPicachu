import {useCallback} from 'react';
import {NavigateOptions, useLocation, useNavigate} from 'react-router';
import {has, maybe, not} from '@ryandur/sand';
import * as schema from 'schemawax';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {addressQuery, Choices} from './address-query';
import {keepingThePlace} from './keeping-the-place';

export type DecodedValues = {[name: string]: string | number};

const keptAndSet = (kept: [string, string][], chosen: Choices): URLSearchParams => {
  const written = new Map(addressQuery.pairsOf(chosen));
  const keptInItsPlace = (pair: [string, string], at: number, pairs: readonly [string, string][]): boolean =>
    not(written.has(pair[0])) || addressQuery.firstOfItsName(pair, at, pairs);
  const replaced = kept.filter(keptInItsPlace)
    .map(([name, value]): [string, string] => [name, maybe(written.get(name)).orElse(value)]);
  const added = [...written.entries()].filter(([name]) => not(kept.some(([key]) => key === name)));
  return new URLSearchParams([...replaced, ...added]);
};

export type SearchParamDecoders<T> = {[K in keyof T]: schema.Decoder<T[K]>};

const givenIn = (chosen: Choices): Choices =>
  Object.fromEntries(Object.entries(chosen).filter(([, value]) => has(value)));

const decodedFrom = <T>(decoders: SearchParamDecoders<T>, shown: URLSearchParams): Partial<T> => {
  const decoderByName = new Map(Object.entries<schema.Decoder<unknown>>(decoders));
  const accepted = Object.fromEntries(Object.entries(addressQuery.firstOfEach(shown))
    .filter(([name, value]) => maybe(decoderByName.get(name)).map(decoder => decoder.is(value)).orElse(false)));
  return schema.object({optional: decoders}).forceDecode(accepted);
};

type MoveOptions = NavigateOptions & {
  at?: string;
};

type KeepOptions = MoveOptions & {
  without?: readonly string[];
};

type Given<T, D> = Partial<T> & Required<Pick<T, keyof D & keyof T>>;

export type DecodedSearchParams<T, D> = Given<T, D> & {
  keep: (chosen: Partial<T>, options?: KeepOptions) => void;
  without: (names: readonly string[], options?: MoveOptions) => void;
  correctedWithout: (names: readonly string[]) => void;
  addressWith: (chosen: Partial<T>, pathname: string) => string;
  addressWithout: (names: readonly string[], pathname: string) => string;
};

export function useDecodedSearchParams<T extends DecodedValues>(
  decoders: SearchParamDecoders<T>
): DecodedSearchParams<T, Record<never, never>>;
export function useDecodedSearchParams<T extends DecodedValues, D extends Partial<NoInfer<T>>>(
  decoders: SearchParamDecoders<T>,
  defaults: D
): DecodedSearchParams<T, D>;
export function useDecodedSearchParams<T extends DecodedValues>(
  decoders: SearchParamDecoders<T>,
  defaults: Partial<T> = {}
): DecodedSearchParams<T, Record<never, never>> {
  const searchParams = useSearchParamsWithNewNames();
  const navigate = useNavigate();
  const shown = useSearchParamsOnceHydrated();
  const {hash} = useLocation();
  const goTo = (search: URLSearchParams, {at, ...options}: MoveOptions = {}) =>
    void navigate({pathname: at, search: addressQuery.fromParams(search)}, {...keepingThePlace, ...options});
  const correctedWithout = useCallback((names: readonly string[]) => void navigate(
    {search: addressQuery.fromParams(addressQuery.without(names, searchParams)), hash},
    {...keepingThePlace, replace: true}
  ), [searchParams, hash, navigate]);

  return {
    ...defaults,
    ...decodedFrom(decoders, shown),
    keep: (chosen, {without: dropped = [], ...options} = {}) =>
      goTo(keptAndSet([...addressQuery.without(dropped, searchParams)], chosen), options),
    without: (names, options) => goTo(addressQuery.without(names, searchParams), options),
    correctedWithout,
    addressWith: (chosen, pathname) =>
      `${pathname}${addressQuery.fromChoices({...addressQuery.firstOfEach(shown), ...givenIn(chosen)})}`,
    addressWithout: (names, pathname) => `${pathname}${addressQuery.fromParams(addressQuery.without(names, shown))}`
  };
}
