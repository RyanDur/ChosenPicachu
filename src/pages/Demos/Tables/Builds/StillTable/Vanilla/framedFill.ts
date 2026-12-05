import {maybe} from '@ryandur/sand';
import {Store, store} from '@components/store';
import {Exchange} from '../../../../Market';
import {ReaderChoices, readerChose} from '../../../readerChose';
import {marketFill} from './fill';
import {ShownNumbers, ShownNumbersAction, shownNumbers} from './shownNumbers';

const fromItsPage = (framed: Window, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

type Shown = Store<ShownNumbers, ShownNumbersAction>;

const obey = (table: HTMLTableElement, shown: Shown, {widths, numbers}: ReaderChoices): void => {
  table.classList.toggle('columns-sized-by-content', widths === 'sized');
  shown.dispatch(shownNumbers.readerChose(numbers));
};

const hearing = (framed: Window, table: HTMLTableElement, shown: Shown) => (heard: MessageEvent): void => {
  if (fromItsPage(framed, heard)) {
    readerChose.heard(heard.data).map(choices => obey(table, shown, choices));
  }
};

const into = (document: Document, exchange: Exchange): void => {
  maybe(document.querySelector('table')).mBind(table => maybe(document.defaultView).map(framed => {
    const shown = store({slice: shownNumbers.slice});
    shown.subscribe((_, current) => marketFill.write(table, shownNumbers.rowsOf(current())));
    framed.addEventListener('message', hearing(framed, table, shown));
    marketFill.into(document, exchange, rows => shown.dispatch(shownNumbers.marketAnswered(rows)));
  }));
};

export const framedFill = {into};
