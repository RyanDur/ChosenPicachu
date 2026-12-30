import * as schema from 'schemawax';
import {Maybe, maybe} from '@ryandur/sand';
import {ColumnWidths} from '@components/DragSortableTable/model';
import {addressedOrder} from '../addressedOrder';
import {columnOrder} from '../columnOrder';

const name = 'demos-shares';

const whole = 100;

const roundingRoom = 0.5;

type WrittenShare = readonly [string, number];

const namedIn = (written: string): WrittenShare[] => written.split(',').map(pair => {
  const [column, share] = pair.split(':');
  return [column, Number(share)];
});

const sumOf = (named: readonly WrittenShare[]): number => named.reduce((sum, [, share]) => sum + share, 0);

const sharesFill = (named: readonly WrittenShare[]): boolean =>
  named.every(([, share]) => share > 0) && Math.abs(sumOf(named) - whole) <= roundingRoom;

const namesEachColumnOnce = (named: readonly WrittenShare[]): boolean =>
  addressedOrder.namesEachOnce(named.map(([column]) => column), columnOrder.columns);

const refused = (written: string): never => {
  throw new schema.DecoderError(
    `The address names a share for each of ${columnOrder.columns.join(', ')}, filling the table, not ${written}`);
};

const decoder: schema.Decoder<string> = schema.string.andThen(written => {
  const named = namedIn(written);
  return namesEachColumnOnce(named) && sharesFill(named) ? written : refused(written);
});

const sharesIn = (written: string): ColumnWidths => {
  const named = namedIn(written);
  const sum = sumOf(named);
  return Object.fromEntries(named.map(([column, share]) => [column, share * whole / sum]));
};

const givenFrom = (written: Maybe<string>): Maybe<ColumnWidths> => written.map(sharesIn);

const readFrom = (search: string): Maybe<ColumnWidths> =>
  givenFrom(maybe(new URLSearchParams(search).get(name)).mBind(written => maybe(decoder.decode(written))));

const roundedToHundredth = (share: number): number => Math.round(share * 100) / 100;

const writtenFrom = (shares: ColumnWidths): string =>
  columnOrder.columns.map(column => `${column}:${roundedToHundredth(shares[column])}`).join(',');

export const columnShares = {name, decoder, givenFrom, readFrom, writtenFrom};
