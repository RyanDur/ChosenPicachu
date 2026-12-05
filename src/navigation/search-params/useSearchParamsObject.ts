import {NavigateOptions} from 'react-router';
import {has, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';
import {addressQuery} from './address-query';
import {SearchParamDecoders, useDecodedSearchParams} from './useDecodedSearchParams';

const filterEmpty = (params: {[key: string]: string | number}): {[key: string]: string | number} =>
  Object.entries(params).reduce((kept, [key, value]) => has(value) ? {...kept, [key]: value} : kept, {});

type UpdateOptions = NavigateOptions & {
  without?: string[];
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
  decoders: SearchParamDecoders<T>
): SearchParamsObject<T, Record<never, never>>;
export function useSearchParamsObject<T extends Params, D extends Partial<NoInfer<T>>>(
  decoders: SearchParamDecoders<T>,
  defaults: D
): SearchParamsObject<T, D>;
export function useSearchParamsObject<T extends Params>(
  decoders: SearchParamDecoders<T>,
  defaults: Partial<T> = {}
): SearchParamsObject<T, Record<never, never>> {
  const decoded = useDecodedSearchParams(decoders, defaults);
  const searchParams = useSearchParamsWithNewNames();
  const shown = useHydrated() ? searchParams : new URLSearchParams();

  const searchFromShown = (params = {}): string =>
    addressQuery.from({...Object.fromEntries(shown.entries()), ...filterEmpty(params)});

  const searchFromAddress = (params = {}): string =>
    addressQuery.from({...Object.fromEntries(searchParams.entries()), ...filterEmpty(params)});

  const searchWithout = (params: string[]): string =>
    addressQuery.from(new URLSearchParams([...searchParams].filter(([key]) => not(params.includes(key)))));

  return {
    ...decoded,
    updateSearchParams: decoded.keep,
    searchFromShown,
    searchFromAddress,
    searchWithout,
    removeSearchParams: decoded.drop
  };
}
