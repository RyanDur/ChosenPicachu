import {maybe} from '@ryandur/sand';
import {tradeTotals} from '../Market';
import {addressedOrder} from './addressedOrder';

const rows: readonly string[] = tradeTotals.lookbacks.map(({lookback}) => lookback);

const decoder = addressedOrder.naming(rows);

const name = 'demos-rows';

const readFrom = (search: string): readonly string[] =>
  maybe(new URLSearchParams(search).get(name))
    .mBind(written => maybe(decoder.decode(written)))
    .map(addressedOrder.namesIn)
    .orElse(rows);

const writtenFrom = (arranged: readonly string[]): string => arranged.join(',');

export const rowOrder = {name, decoder, readFrom, writtenFrom};
