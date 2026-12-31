import {useCallback, useEffect, useEffectEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {historyTraversedMessage, HistoryTraversed} from '../historyTraversedMessage';
import {useFrameFacts} from '../useFrameFacts';
import {useFrameSource} from '../useFrameSource';
import {useReaderChoices} from '../useReaderChoices';
import {chosenColumns, ColumnsChosen, columnOrder} from '../../columnOrder';
import {
  columnShares, chosenShares, SharesChosen, sharesForgottenMessage, SharesForgotten
} from '../../columnShares';
import {useColumnTraversal, useRowTraversal, useShareTraversal, useSortTraversal} from '../../keptArrangement';
import {columnSortMessage, ColumnSorted} from '../../ordering';
import {choicesMessage, Chose} from '../../readerChoices';
import {chosenRows, RowsChosen, rowOrder} from '../../rowOrder';

type FrameTelling = {readonly waitingForFrame: boolean};

export const useFrameTelling = ({waitingForFrame}: FrameTelling): void => {
  const page = usePage();
  const readerChoices = useReaderChoices();
  const {load} = useFrameFacts().facts;
  const {movesColumns, movesRows, ordersRows, resizesColumns} = useFrameSource();

  const tellFrame = useCallback((
    message: Chose | ColumnsChosen | RowsChosen | ColumnSorted | SharesChosen | SharesForgotten | HistoryTraversed
  ): void => {
    maybe(load).map(({framed}) => framed.postMessage(message, page.origin));
  }, [load, page]);
  useEffect(() => {
    const traversed = (): void => tellFrame(historyTraversedMessage.telling());
    page.addEventListener('popstate', traversed);
    return () => page.removeEventListener('popstate', traversed);
  }, [page, tellFrame]);
  const owedOrder = useEffectEvent((): boolean => waitingForFrame);
  useEffect(() => {
    readerChoices.whenChosen(chose =>
      tellFrame(choicesMessage.telling(owedOrder() ? chose : {widths: chose.widths, numbers: chose.numbers})));
  }, [readerChoices, tellFrame]);
  useColumnTraversal(useCallback(traversed => {
    if (movesColumns) {
      tellFrame(chosenColumns.telling(columnOrder.writtenFrom(traversed)));
    }
  }, [tellFrame, movesColumns]));
  useRowTraversal(useCallback(traversed => {
    if (movesRows) {
      tellFrame(chosenRows.telling(rowOrder.writtenFrom(traversed)));
    }
  }, [tellFrame, movesRows]));
  useSortTraversal(useCallback(traversed => {
    if (ordersRows) {
      tellFrame(columnSortMessage.telling(traversed));
    }
  }, [tellFrame, ordersRows]));
  useShareTraversal(useCallback(traversed => {
    if (resizesColumns) {
      tellFrame(traversed.either(
        given => chosenShares.telling(columnShares.writtenFrom(given)),
        () => sharesForgottenMessage.telling()));
    }
  }, [tellFrame, resizesColumns]));
};
