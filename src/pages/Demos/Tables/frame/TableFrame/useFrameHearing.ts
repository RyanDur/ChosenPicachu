import {frameFactsChange} from '../frameFactsChange';
import {useFrameFacts} from '../useFrameFacts';
import {useFrameMessages} from '../useFrameMessages';
import {columnOrder, columnsMovedMessage} from '../../columnOrder';
import {columnsResizedMessage} from '../../columnShares';
import {useColumnOrder, useColumnShares, useColumnSort, useRowOrder} from '../../keptArrangement';
import {columnSortMessage} from '../../ordering';
import {choicesAppliedMessage} from '../../readerChoices';
import {rowOrder, rowsMovedMessage} from '../../rowOrder';
import {rowsFactsMessage, tableFacts} from '../../tableFacts';

type FrameHearing = {readonly onChoicesApplied: () => void};

export const useFrameHearing = ({onChoicesApplied}: FrameHearing): void => {
  const {facts: {load}, dispatch} = useFrameFacts();
  const keepFramedColumns = useColumnOrder().keepFramedLanding;
  const keepFramedRows = useRowOrder().keepFramedLanding;
  const {keepFramedChosen} = useColumnSort();
  const {keepFramedResized} = useColumnShares();

  useFrameMessages({
    load,
    hears: message => {
      tableFacts.heard(message).map(facts => dispatch(frameFactsChange.told({facts})));
      rowsFactsMessage.heard(message).map(facts => dispatch(frameFactsChange.rowsTold({facts})));
      columnsMovedMessage.heard(message).map(columns => keepFramedColumns(columnOrder.readKnown(columns)));
      rowsMovedMessage.heard(message).map(rows => keepFramedRows(rowOrder.readKnown(rows)));
      columnSortMessage.heard(message).map(keepFramedChosen);
      columnsResizedMessage.heard(message).map(keepFramedResized);
      if (choicesAppliedMessage.heard(message)) onChoicesApplied();
    }
  });
};
