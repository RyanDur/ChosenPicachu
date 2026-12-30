import * as schema from 'schemawax';
import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {ArrangementAction, arrangements, Sort, sorting} from '@components/DragSortableTable/model';
import {cells} from '@components/market/lookbacks';

const measures: readonly string[] = cells.numberNames;

const name = 'demos-ordered';

const sortIn = (written: string): Maybe<Sort> => {
  const [column, chosen, ...beyond] = written.split(',');
  return sorting.choiceOf(chosen).mBind(sorting.directionOf)
    .mBind(direction => maybe(measures.includes(column) && not(beyond.length) ? {column, direction} : undefined));
};

const refused = (written: string): never => {
  throw new schema.DecoderError(`The address names a measure and a direction, not ${written}`);
};

const decoder: schema.Decoder<string> = schema.string.andThen(written =>
  sortIn(written).either(() => written, () => refused(written)));

const readFrom = (search: string): Maybe<Sort> => maybe(new URLSearchParams(search).get(name)).mBind(sortIn);

const writtenFrom = ({column, direction}: Sort): string => `${column},${direction}`;

const given = (ordering: Maybe<Sort>, showing?: Sort): Maybe<ArrangementAction> => ordering.either(
  ({column, direction}) => some(arrangements.sorted({column, direction: some(direction)})),
  () => maybe(showing).map(({column}) => arrangements.sorted({column, direction: nothing()}))
);

export const columnSort = {name, decoder, sortIn, readFrom, writtenFrom, given};
