import {arrangements} from '@components/DragSortableTable/model';
import {MarketStore} from '@components/market';
import {chosenRows, rowOrder, rowsMovedMessage} from '../../rowOrder';
import {framesPage} from './framesPage';

const sharedWithThePage = (framed: Window, table: HTMLTableElement, market: MarketStore): void => {
  table.addEventListener('row-landed', () => {
    const rows = rowOrder.writtenFrom(market.state.arrangement.rows);
    framed.parent.postMessage(rowsMovedMessage.telling(rows), framed.origin);
  });
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard)) {
      chosenRows.heard(heard.data)
        .map(rows => market.dispatch(arrangements.rowsGiven({rows: rowOrder.readKnown(rows)})));
    }
  });
};

export const framedRowOrder = {sharedWithThePage};
