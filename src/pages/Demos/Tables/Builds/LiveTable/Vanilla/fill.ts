import {maybe, Maybe, not} from '@ryandur/sand';
import {cells, exchange, Exchange, marketActions, marketReads, MarketState, MarketStore, marketStore, Measures} from '../../../../Market';
import {marketTrouble} from '../../market-trouble';
import {tradePathSaid} from '../../trade-path-said';
import {numberCell} from '../../../Frame/Vanilla/table';
import {tradesHeld} from '../../../tradesHeld';
import {tradesHeldMessage} from '../../../tradesHeldMessage';
import {tradesAskedMessage} from '../../../tradesAskedMessage';

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => numberCell.write(cell, rows[at][cells.numberNames[column]])));

const says = (path: Element, name: string, words: string): void => {
  maybe([...path.children].find(step => step.querySelector('strong')?.textContent === name))
    .mBind(step => maybe(step.querySelector('.trade-path-says')))
    .map(line => {
      if (line.textContent !== words) line.textContent = words;
    });
};

const tell = (path: Element, state: MarketState): void => {
  says(path, tradePathSaid.steps.action, tradePathSaid.action(marketReads.lastDelivery(state)));
  says(path, tradePathSaid.steps.store, tradePathSaid.store(marketReads.tradesInTheHour(state)));
  says(path, tradePathSaid.steps.read, tradePathSaid.read);
  says(path, tradePathSaid.steps.table, tradePathSaid.table(marketReads.cellsWritten(state)));
};

const tellThePage = (state: MarketState): void =>
  window.parent.postMessage(tradesHeldMessage.telling(tradesHeld.of(state)), window.origin);

const toldThePage = (previous: MarketState, state: MarketState): void => {
  if (not(tradesHeld.alike(tradesHeld.of(previous), tradesHeld.of(state)))) tellThePage(state);
};

const fromItsPage = ({source, origin}: MessageEvent): boolean => source === window.parent && origin === window.origin;

const answeredThePage = (market: MarketStore) => (heard: MessageEvent): void => {
  if (fromItsPage(heard) && tradesAskedMessage.heard(heard.data)) tellThePage(market.state);
};

const tableIn = (document: Document): Maybe<HTMLTableElement> =>
  maybe(document.querySelector('table'));

const fill = (table: HTMLTableElement, status: Element, path: Maybe<Element>, environment: Exchange): void => {
  const market = marketStore(exchange(environment, window, () => undefined));
  market.subscribe(previous => {
    path.map(steps => tell(steps, market.state));
    toldThePage(previous, market.state);
    const trouble = marketTrouble.said(market.state);
    if (status.textContent !== trouble) status.textContent = trouble;
    if (marketReads.historyStatus(market.state) === 'waiting') return;
    write(table, marketReads.lookbackRows(market.state));
    table.setAttribute('aria-busy', 'false');
  });
  window.addEventListener('message', answeredThePage(market));
  market.dispatch(marketActions.feedRequested());
};

const into = (document: Document, environment: Exchange): void => {
  tableIn(document).map(table => maybe(document.querySelector('output')).map(status =>
    fill(table, status, maybe(document.querySelector('.trade-path')), environment)));
};

export const liveFill = {into};
