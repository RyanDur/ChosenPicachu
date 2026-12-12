import {Dispatch, useEffect, useEffectEvent} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ColumnWidths, Resized, TableAction, tableActions} from '@components/DragSortableTable/model';
import {useColumnShares} from './useColumnShares';
import {useReaderArrived} from './useReaderArrived';
import {useSharesTraversed} from './useSharesTraversed';

export const useSharesKept = (dispatch: Dispatch<TableAction>, floorsNow: () => ColumnWidths) => {
  const {given, keepResized} = useColumnShares();

  const {key} = useLocation();
  const arrived = useReaderArrived();

  const giveShares = (shares: Maybe<ColumnWidths>): void =>
    shares.either(
      widths => dispatch(tableActions.widthsGiven(widths, floorsNow())),
      () => dispatch(tableActions.widthsForgotten()));
  const give = useEffectEvent(giveShares);

  useEffect(() => {
    if (arrived) {
      give(given);
    }
  }, [given, arrived, key]);

  useSharesTraversed(giveShares);

  return {
    resized: ({shares}: Resized) => keepResized(shares)
  };
};
