import * as schema from 'schemawax';
import type {SearchParamDecoders} from './useDecodedSearchParams';

export const writtenChoices = {
  decodersOf: (names: readonly string[]): SearchParamDecoders<Record<string, string>> =>
    Object.fromEntries(names.map(name => [name, schema.string]))
};
