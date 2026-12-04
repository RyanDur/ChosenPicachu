import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {cells, exchange, Exchange, marketActions, marketReads, MarketState, marketStore, Measures} from '../../../../Market';
import {marketTrouble} from '../../market-trouble';
import {tradePathSaid} from '../../trade-path-said';
import {numberCell} from '../../../Frame/table';

const numberNames = cells.measures.map(({name}) => name).filter(name => name !== 'lookback');

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => numberCell.write(cell, rows[at][numberNames[column]])));

const says = (path: Element, step: number, words: string): void => {
  maybe(path.children[step - 1]?.querySelector('.trade-path-says')).map(line => {
    if (line.textContent !== words) line.textContent = words;
  });
};

const tell = (path: Element, state: MarketState): void => {
  says(path, 2, tradePathSaid.action(marketReads.lastDelivery(state)));
  says(path, 3, tradePathSaid.store(marketReads.tradesInTheHour(state)));
  says(path, 5, tradePathSaid.table(marketReads.cellsWritten(state)));
};

const tableIn = (document: Document): Maybe<HTMLTableElement> =>
  maybe(document.querySelector('table')).mBind(table => table instanceof HTMLTableElement ? some(table) : nothing());

const fill = (table: HTMLTableElement, status: Element, path: Element, environment: Exchange): void => {
  const market = marketStore(exchange(environment, window, () => undefined));
  market.subscribe(() => {
    tell(path, market.state);
    const trouble = marketTrouble.said(market.state);
    if (status.textContent !== trouble) status.textContent = trouble;
    if (marketReads.historyStatus(market.state) === 'waiting') return;
    write(table, marketReads.lookbackRows(market.state));
    table.setAttribute('aria-busy', 'false');
  });
  market.dispatch(marketActions.feedRequested());
};

const into = (document: Document, environment: Exchange): void => {
  tableIn(document).map(table => maybe(document.querySelector('output')).map(status =>
    maybe(document.querySelector('.trade-path')).map(path => fill(table, status, path, environment))));
};

export const liveFill = {into};
