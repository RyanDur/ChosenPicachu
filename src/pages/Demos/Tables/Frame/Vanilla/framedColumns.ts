import {arrangements} from '@components/DragSortableTable/model';
import {MarketStore} from '@pages/Demos/Market';
import {choicesAppliedMessage} from '../../choicesAppliedMessage';
import {chosenColumns} from '../../chosenColumns';
import {columnOrder} from '../../columnOrder';
import {columnsMovedMessage} from '../../columnsMovedMessage';

const fromItsPage = (framed: Window, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

const sharedWithThePage = (framed: Window, table: HTMLTableElement, market: MarketStore): void => {
  framed.addEventListener('message', heard => {
    if (fromItsPage(framed, heard)) {
      chosenColumns.heard(heard.data).map(columns => {
        market.dispatch(arrangements.columnsGiven(columnOrder.readKnown(columns)));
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
