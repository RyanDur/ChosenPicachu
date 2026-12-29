import {Dispatch, useEffect, useEffectEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {ColumnWidths, Resized, TableAction, tableActions} from '@components/DragSortableTable/model';
import {useColumnShares} from '../../useColumnShares';
import {useReaderArrived} from '../../useReaderArrived';
import {useSharesTraversed} from '../../useSharesTraversed';

export const useSharesKept = (dispatch: Dispatch<TableAction>, floorsNow: () => ColumnWidths) => {
  const {given, keepResized} = useColumnShares();

  const arrived = useReaderArrived();

  const giveShares = (shares: Maybe<ColumnWidths>): void =>
    shares.either(
      widths => dispatch(tableActions.widthsGiven({widths, floors: floorsNow()})),
      () => dispatch(tableActions.widthsForgotten()));
  const giveArrived = useEffectEvent((shares: Maybe<ColumnWidths>): void => {
    if (arrived) {
      giveShares(shares);
    }
  });

  useEffect(() => giveArrived(given), [given]);

  useSharesTraversed(giveShares);

  return {
    resized: ({shares}: Resized) => keepResized(shares)
  };
};
