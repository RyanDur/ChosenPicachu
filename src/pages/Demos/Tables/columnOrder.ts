import * as schema from 'schemawax';
import {maybe, not} from '@ryandur/sand';
import {survey} from '@components/DragSortableTable/model';
import {cells} from '../Market';

const columns = cells.measures.map(({name}) => name);

const movable: readonly string[] = columns.filter((_, position) => not(survey.anchored(position, columns.length)));

const namesIn = (written: string): string[] => written.split(',');

const namesEachMovableOnce = (names: readonly string[]): boolean =>
  names.length === movable.length && movable.every(name => names.includes(name));

const decoder: schema.Decoder<string> = schema.string.andThen(written => {
  if (!namesEachMovableOnce(namesIn(written))) {
    throw new schema.DecoderError(`The address names each of ${movable.join(', ')} once, not ${written}`);
  }
  return written;
});

const name = 'demos-columns';

const columnsFrom = (written?: string): readonly string[] =>
  maybe(written).map(namesIn).map(names => [columns[0], ...names, columns[columns.length - 1]]).orElse(columns);

const writtenFrom = (arranged: readonly string[]): string => arranged.filter(column => movable.includes(column)).join(',');

const alreadyWritten = (landing: string, written?: string): boolean => landing === writtenFrom(columnsFrom(written));

export const columnOrder = {name, decoder, columnsFrom, writtenFrom, alreadyWritten};
