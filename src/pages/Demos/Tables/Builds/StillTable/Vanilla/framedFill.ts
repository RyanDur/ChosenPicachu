import {maybe} from '@ryandur/sand';
import {Store, store} from '@components/store';
import {Exchange} from '../../../../Market';
import {ReaderChoices, readerChose} from '../../../readerChose';
import {readerChoseApplied} from '../../../readerChoseApplied';
import {marketRefusal} from '../..';
import {Snapshot} from '../table-snapshot';
import {marketFill} from './fill';
import {ShownNumbers, ShownNumbersAction, shownNumbers} from './shownNumbers';

type Shown = Store<ShownNumbers, ShownNumbersAction>;

type Stop = () => void;

type Framed = {readonly framed: Window; readonly table: HTMLTableElement; readonly status: Element};

const show = ({table, status}: Framed, {rows, busy, refused}: Snapshot): void => {
  marketFill.write(table, rows);
  table.setAttribute('aria-busy', String(busy));
  status.textContent = refused ? marketRefusal : '';
};

const fromItsPage = ({framed}: Framed, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

const obey = ({framed, table}: Framed, shown: Shown, {widths, numbers}: ReaderChoices): void => {
  table.classList.toggle('columns-sized-by-content', widths === 'sized');
  shown.dispatch(shownNumbers.readerChose(numbers));
  framed.parent.postMessage(readerChoseApplied.telling(), framed.origin);
};

const hearing = (framing: Framed, shown: Shown) => (heard: MessageEvent): void => {
  if (fromItsPage(framing, heard)) {
    readerChose.heard(heard.data).map(choices => obey(framing, shown, choices));
  }
};

const stand = (framing: Framed, exchange: Exchange): Stop => {
  const shown = store({slice: shownNumbers.slice});
  shown.subscribe((_, current) => show(framing, shownNumbers.snapshotOf(current())));
  const listening = new AbortController();
  framing.framed.addEventListener('message', hearing(framing, shown), {signal: listening.signal});
  marketFill.ask(exchange, {
    arrived: rows => shown.dispatch(shownNumbers.marketAnswered(rows)),
    refused: () => shown.dispatch(shownNumbers.marketRefused()),
    unasked: () => shown.dispatch(shownNumbers.noMarketToAsk())
  });
  return () => listening.abort();
};

const into = (document: Document, exchange: Exchange): Stop =>
  maybe(document.defaultView).mBind(framed => maybe(document.querySelector('table')).mBind(table =>
    maybe(document.querySelector('output')).map(status => stand({framed, table, status}, exchange))))
    .orElse(() => undefined);

export const framedFill = {into};
