import {arrangements} from '@components/DragSortableTable/model';
import {MarketStore} from '@pages/Demos/Market';
import {choicesAppliedMessage} from '../../choicesAppliedMessage';
import {chosenColumns} from '../../chosenColumns';
import {columnOrder} from '../../columnOrder';
import {columnsMovedMessage} from '../../columnsMovedMessage';
import {framesPage} from './framesPage';

const sharedWithThePage = (framed: Window, table: HTMLTableElement, market: MarketStore): void => {
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard)) {
      chosenColumns.heard(heard.data).map(columns => {
        market.dispatch(arrangements.columnsGiven({columns: columnOrder.readKnown(columns)}));
        framed.parent.postMessage(choicesAppliedMessage.telling(), framed.origin);
      });
    }
  });
  table.addEventListener('column-landed', () => {
    const columns = columnOrder.writtenFrom(market.state.arrangement.columns);
    framed.parent.postMessage(columnsMovedMessage.telling(columns), framed.origin);
  });
};

export const framedColumns = {sharedWithThePage};
