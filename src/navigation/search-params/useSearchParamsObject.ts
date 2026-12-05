import {NavigateOptions} from 'react-router';
import {has} from '@ryandur/sand';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {addressQuery} from './address-query';
import {
  DecodedSearchParams, DecodedValues, SearchParamDecoders, useDecodedSearchParams
} from './useDecodedSearchParams';

const filterEmpty = (params: {[key: string]: string | number}): {[key: string]: string | number} =>
  Object.entries(params).reduce((kept, [key, value]) => has(value) ? {...kept, [key]: value} : kept, {});

type UpdateOptions = NavigateOptions & {
  without?: string[];
};

type SearchParamsObject<T, D> = DecodedSearchParams<T, D> & {
  updateSearchParams: (params: Partial<T>, options?: UpdateOptions) => void;
  removeSearchParams: (params: string[], options?: NavigateOptions) => void;
  searchFromShown: (params: Partial<T>) => string;
  searchFromAddress: (params: Partial<T>) => string;
  searchWithout: (params: string[]) => string;
};

export function useSearchParamsObject<T extends DecodedValues>(
  decoders: SearchParamDecoders<T>
): SearchParamsObject<T, Record<never, never>>;
export function useSearchParamsObject<T extends DecodedValues, D extends Partial<NoInfer<T>>>(
  decoders: SearchParamDecoders<T>,
  defaults: D
): SearchParamsObject<T, D>;
export function useSearchParamsObject<T extends DecodedValues>(
  decoders: SearchParamDecoders<T>,
  defaults: Partial<T> = {}
): SearchParamsObject<T, Record<never, never>> {
  const decoded = useDecodedSearchParams(decoders, defaults);
  const searchParams = useSearchParamsWithNewNames();
  const shown = useSearchParamsOnceHydrated();

  const searchFromShown = (params = {}): string =>
    addressQuery.fromChoices({...addressQuery.firstOfEach(shown), ...filterEmpty(params)});

  const searchFromAddress = (params = {}): string =>
    addressQuery.fromChoices({...addressQuery.firstOfEach(searchParams), ...filterEmpty(params)});

  const searchWithout = (params: string[]): string =>
    addressQuery.fromParams(addressQuery.without(params, searchParams));

  return {
    ...decoded,
    updateSearchParams: decoded.keep,
    searchFromShown,
    searchFromAddress,
    searchWithout,
    removeSearchParams: decoded.without
  };
}
