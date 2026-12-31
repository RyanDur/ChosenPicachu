import {maybe, Maybe, not} from '@ryandur/sand';
import {browserClock} from '@page/pageTime/browserClock';
import {
  exchange, FeedSettings, marketActions, marketReads, MarketState, MarketStore, marketStore
} from '@components/market';
import {cells, Measures} from '@components/market/lookbacks';
import {marketTrouble} from './marketTrouble';
import {numberCell} from '../../../frame/vanilla/tableBehavior';
import {tradesFacts, tradesHeldMessage, tradesAskedMessage} from '../../../tradesFacts';

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => numberCell.write(cell, rows[at][cells.numberNames[column]])));

const tellPage = (state: MarketState): void =>
  window.parent.postMessage(tradesHeldMessage.telling(tradesFacts.of(state)), window.origin);

const tellPageOfChange = (previous: MarketState, state: MarketState): void => {
  if (not(tradesFacts.alike(tradesFacts.of(previous), tradesFacts.of(state)))) tellPage(state);
};

const fromItsPage = ({source, origin}: MessageEvent): boolean => source === window.parent && origin === window.origin;

const answersPage = (market: MarketStore) => (heard: MessageEvent): void => {
  if (fromItsPage(heard) && tradesAskedMessage.heard(heard.data)) tellPage(market.state);
};

const tableIn = (document: Document): Maybe<HTMLTableElement> =>
  maybe(document.querySelector('table'));

const fill = (table: HTMLTableElement, status: Element, environment: FeedSettings): void => {
  const market = marketStore(exchange({
    feed: environment, paints: window, now: browserClock.now, onTrouble: () => undefined
  }));
  market.subscribe(previous => {
    tellPageOfChange(previous, market.state);
    const trouble = marketTrouble.said(market.state);
    if (status.textContent !== trouble) status.textContent = trouble;
    if (marketReads.historyStatus(market.state) === 'waiting') return;
    write(table, marketReads.lookbackRows(market.state));
    table.setAttribute('aria-busy', 'false');
  });
  window.addEventListener('message', answersPage(market));
  market.dispatch(marketActions.feedRequested());
};

const into = (document: Document, environment: FeedSettings): void => {
  tableIn(document).map(table => maybe(document.querySelector('output')).map(status =>
    fill(table, status, environment)));
};

export const liveFill = {into};
