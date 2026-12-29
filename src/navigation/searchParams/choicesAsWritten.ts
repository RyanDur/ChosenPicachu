import * as schema from 'schemawax';
import type {SearchParamDecoders} from './useDecodedSearchParams';

export const choicesAsWritten = {
  decodersOf: (names: readonly string[]): SearchParamDecoders<Record<string, string>> =>
    Object.fromEntries(names.map(name => [name, schema.string]))
};
