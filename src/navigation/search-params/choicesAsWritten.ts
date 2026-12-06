import * as schema from 'schemawax';
import type {SearchParamDecoders} from './useDecodedSearchParams';

export type ChoicesAsWritten = Readonly<Partial<Record<string, string>>>;

export const choicesAsWritten = {
  decodersOf: (names: readonly string[]): SearchParamDecoders<Record<string, string>> =>
    Object.fromEntries(names.map(name => [name, schema.string])),
  pickedFrom: (names: readonly string[], decoded: ChoicesAsWritten): ChoicesAsWritten =>
    Object.fromEntries(names.map(name => [name, decoded[name]]))
};
