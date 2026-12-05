import {has, Maybe, maybe} from '@ryandur/sand';
import {cells, Exchange, Measures} from '../../../../Market';
import {marketSnapshot} from '../snapshot';

import {marketRefusal} from '../..';

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => {
      cell.textContent = rows[at][cells.numberNames[column]].display;
    }));

const tableIn = (document: Document): Maybe<HTMLTableElement> =>
  maybe(document.querySelector('table'));

type Arrived = (rows: readonly Measures[]) => void;

const fill = (
  table: HTMLTableElement, status: Element, {tradeHistory, tradeProduct}: Exchange, arrived: Arrived
): void => {
  const answered = (): void => table.setAttribute('aria-busy', 'false');
  maybe(tradeHistory, has).either(
    base => marketSnapshot.taken(base, tradeProduct)
      .onSuccess(rows => {
        arrived(rows);
        answered();
      })
      .onFailure(() => {
        status.textContent = marketRefusal;
        answered();
      }),
    answered);
};

const into = (document: Document, exchange: Exchange, arrived: Arrived): void => {
  tableIn(document).map(table =>
    maybe(document.querySelector('output')).map(status => fill(table, status, exchange, arrived)));
};

export const marketFill = {into, write};
