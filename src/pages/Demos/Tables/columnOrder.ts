import * as schema from 'schemawax';
import {Maybe, maybe, not, some} from '@ryandur/sand';
import {survey} from '@components/DragSortableTable/model';
import {cells} from '../Market';

const columns = cells.measures.map(({name}) => name);

const movable: readonly string[] = columns.filter((_, position) => not(survey.anchored(position, columns.length)));

const namesIn = (written: string): string[] => written.split(',');

const namesEachMovableOnce = (names: readonly string[]): boolean =>
  names.length === movable.length && movable.every(name => names.includes(name));

const decoder: schema.Decoder<string> = schema.string.andThen(written => {
  if (not(namesEachMovableOnce(namesIn(written)))) {
    throw new schema.DecoderError(`The address names each of ${movable.join(', ')} once, not ${written}`);
  }
  return written;
});

const name = 'demos-columns';

const seatedFrom = (written: Maybe<string>): readonly string[] =>
  written.map(namesIn).map(names => [columns[0], ...names, columns[columns.length - 1]]).orElse(columns);

const readKnown = (written: string): readonly string[] => seatedFrom(some(written));

const readFrom = (search: string): readonly string[] =>
  seatedFrom(maybe(new URLSearchParams(search).get(name)).mBind(written => maybe(decoder.decode(written))));

const writtenFrom = (arranged: readonly string[]): string => arranged.filter(column => movable.includes(column)).join(',');

export const columnOrder = {name, decoder, seatedFrom, readKnown, readFrom, writtenFrom};
