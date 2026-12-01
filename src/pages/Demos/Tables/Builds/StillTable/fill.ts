import {has, Maybe, maybe, nothing, some} from '@ryandur/sand';
import {cells, Exchange, Measures} from '../../../Market';
import {marketSnapshot} from './snapshot';

const refusal = 'The market didn’t answer. Reload to try again.';

const numberNames = cells.measures.map(({name}) => name).filter(name => name !== 'lookback');

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => {
      cell.textContent = rows[at][numberNames[column]].display;
    }));

const tableIn = (document: Document): Maybe<HTMLTableElement> =>
  maybe(document.querySelector('table')).mBind(table => table instanceof HTMLTableElement ? some(table) : nothing());

const fill = (table: HTMLTableElement, status: Element, {tradeHistory, tradeProduct}: Exchange): void => {
  const answered = (): void => table.setAttribute('aria-busy', 'false');
  maybe(tradeHistory, has).either(
    base => marketSnapshot.taken(base, tradeProduct)
      .onSuccess(rows => {
        write(table, rows);
        answered();
      })
      .onFailure(() => {
        status.textContent = refusal;
        answered();
      }),
    answered);
};

const into = (document: Document, exchange: Exchange): void => {
  tableIn(document).map(table => maybe(document.querySelector('[role="status"]')).map(status => fill(table, status, exchange)));
};

export const marketFill = {into};
