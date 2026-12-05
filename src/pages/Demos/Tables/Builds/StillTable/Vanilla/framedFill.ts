import {maybe} from '@ryandur/sand';
import {Store, store} from '@components/store';
import {Exchange} from '../../../../Market';
import {readerChose} from '../../../readerChose';
import {marketFill} from './fill';
import {ShownNumbers, ShownNumbersAction, shownNumbers} from './shownNumbers';

const fromItsPage = (framed: Window, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

const hearing = (framed: Window, shown: Store<ShownNumbers, ShownNumbersAction>) => (heard: MessageEvent): void => {
  if (fromItsPage(framed, heard)) {
    readerChose.heard(heard.data).map(({numbers}) => shown.dispatch(shownNumbers.readerChose(numbers)));
  }
};

const into = (document: Document, exchange: Exchange): void => {
  maybe(document.querySelector('table')).mBind(table => maybe(document.defaultView).map(framed => {
    const shown = store({slice: shownNumbers.slice});
    shown.subscribe((_, current) => marketFill.write(table, shownNumbers.rowsOf(current())));
    framed.addEventListener('message', hearing(framed, shown));
    marketFill.into(document, exchange, rows => shown.dispatch(shownNumbers.marketAnswered(rows)));
  }));
};

export const framedFill = {into};
