import {Maybe, maybe, some} from '@ryandur/sand';
import {tradeTotals} from '@components/market/lookbacks';
import {addressedOrder} from '../addressedOrder';

const rows: readonly string[] = tradeTotals.lookbacks.map(({lookback}) => lookback);

const decoder = addressedOrder.naming(rows);

const name = 'demos-rows';

const seatedFrom = (written: Maybe<string>): readonly string[] => written.map(addressedOrder.namesIn).orElse(rows);

const readKnown = (written: string): readonly string[] => seatedFrom(some(written));

const readFrom = (search: string): readonly string[] =>
  seatedFrom(maybe(new URLSearchParams(search).get(name)).mBind(written => maybe(decoder.decode(written))));

const writtenFrom = (arranged: readonly string[]): string => arranged.join(',');

export const rowOrder = {name, decoder, seatedFrom, readKnown, readFrom, writtenFrom};
