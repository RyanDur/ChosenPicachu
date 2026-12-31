import {Maybe, maybe, not, some} from '@ryandur/sand';
import {survey} from '@components/DragSortableTable/model';
import {cells} from '@components/market/lookbacks';
import {addressedOrder} from '../addressedOrder';

const columns = cells.measures.map(({name}) => name);

const movable: readonly string[] = columns.filter((_, position) => not(survey.anchored(position, columns.length)));

const decoder = addressedOrder.naming(movable);

const name = 'demos-columns';

const seatedFrom = (written: Maybe<string>): readonly string[] =>
  written.map(addressedOrder.namesIn).map(names => [columns[0], ...names, columns[columns.length - 1]]).orElse(columns);

const readKnown = (written: string): readonly string[] => seatedFrom(some(written));

const readFrom = (search: string): readonly string[] =>
  seatedFrom(maybe(new URLSearchParams(search).get(name)).mBind(written => maybe(decoder.decode(written))));

const writtenFrom = (arranged: readonly string[]): string => arranged.filter(column => movable.includes(column)).join(',');

export const columnOrder = {name, all: columns, decoder, seatedFrom, readKnown, readFrom, writtenFrom};
