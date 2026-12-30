import {maybe, Maybe, not} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {MarketStore} from '@components/market';
import {choicesMessage} from '../../../readerChoices';
import {framesPage} from '../framesPage';
import {columnSort, columnSortMessage} from '../../../ordering';
import {rowOrder, rowsMovedMessage} from '../../../rowOrder';

const sharedWithThePage = (framed: Window, table: HTMLTableElement, market: MarketStore): void => {
  const given = (ordering: Maybe<Sort>): void => {
    columnSort.given(ordering, market.state.arrangement.sort).map(asked => market.dispatch(asked));
  };
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard)) {
      choicesMessage.heard(heard.data).mBind(({ordered}) => maybe(ordered))
        .map(written => given(columnSort.sortIn(written)));
      columnSortMessage.heard(heard.data).map(given);
    }
  });
  table.addEventListener('sorted', ({detail: {column, direction}}) => {
    const ordering = direction.map((chosen): Sort => ({column, direction: chosen}));
    framed.parent.postMessage(columnSortMessage.telling(ordering), framed.origin);
  });
  table.addEventListener('row-carried-home', () => {
    if (not(market.state.arrangement.sort)) {
      const rows = rowOrder.writtenFrom(market.state.arrangement.rows);
      framed.parent.postMessage(rowsMovedMessage.telling(rows), framed.origin);
    }
  });
};

export const framedOrdering = {sharedWithThePage};
