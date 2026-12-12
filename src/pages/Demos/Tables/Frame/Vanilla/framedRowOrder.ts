import {not} from '@ryandur/sand';
import {arrangements} from '@components/DragSortableTable/model';
import {MarketStore} from '@pages/Demos/Market';
import {chosenRows} from '../../chosenRows';
import {rowOrder} from '../../rowOrder';
import {rowsMovedMessage} from '../../rowsMovedMessage';
import {framesPage} from './framesPage';

const sharedWithThePage = (framed: Window, table: HTMLTableElement, market: MarketStore): void => {
  const tellThePage = (): void => {
    const rows = rowOrder.writtenFrom(market.state.arrangement.rows);
    framed.parent.postMessage(rowsMovedMessage.telling(rows), framed.origin);
  };
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard)) {
      chosenRows.heard(heard.data).map(rows => market.dispatch(arrangements.rowsGiven(rowOrder.readKnown(rows))));
    }
  });
  table.addEventListener('row-landed', tellThePage);
  table.addEventListener('row-carried-home', () => {
    if (not(market.state.arrangement.sort)) {
      tellThePage();
    }
  });
};

export const framedRowOrder = {sharedWithThePage};
