import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {cells, exchange, Exchange, marketActions, marketReads, marketStore, Measures} from '../../../../Market';
import {marketRefusal} from '../../MarketRefusal';
import {numberCell} from '../../NumberCell';

const numberNames = cells.measures.map(({name}) => name).filter(name => name !== 'lookback');

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => numberCell.write(cell, rows[at][numberNames[column]])));

const tableIn = (document: Document): Maybe<HTMLTableElement> =>
  maybe(document.querySelector('table')).mBind(table => table instanceof HTMLTableElement ? some(table) : nothing());

const fill = (table: HTMLTableElement, status: Element, environment: Exchange): void => {
  const market = marketStore(exchange(environment, window, () => undefined));
  market.subscribe(() => {
    const history = marketReads.historyStatus(market.state);
    if (history === 'waiting') return;
    write(table, marketReads.rows(market.state));
    table.setAttribute('aria-busy', 'false');
    if (history === 'refused') status.textContent = marketRefusal;
  });
  market.dispatch(marketActions.feedRequested());
};

const into = (document: Document, environment: Exchange): void => {
  tableIn(document).map(table => maybe(document.querySelector('output')).map(status => fill(table, status, environment)));
};

export const liveFill = {into};
