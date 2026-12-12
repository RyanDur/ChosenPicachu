import {Dispatch, useEffect, useEffectEvent} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {usePage} from '@page';
import {ColumnWidths, Resized, TableAction, tableActions} from '@components/DragSortableTable/model';
import {columnShares} from './columnShares';
import {useColumnShares} from './useColumnShares';
import {useReaderArrived} from './useReaderArrived';

export const useSharesKept = (dispatch: Dispatch<TableAction>, floorsNow: () => ColumnWidths) => {
  const page = usePage();
  const {given, keepResized} = useColumnShares();

  const {key} = useLocation();
  const arrived = useReaderArrived();

  const give = useEffectEvent((shares: Maybe<ColumnWidths>): void =>
    shares.either(
      widths => dispatch(tableActions.widthsGiven(widths, floorsNow())),
      () => dispatch(tableActions.widthsForgotten())));

  useEffect(() => {
    if (arrived) {
      give(given);
    }
  }, [given, arrived, key]);

  // React can miss a resize that Back undoes before it is drawn, so its address reads stay as they were
  useEffect(() => {
    const traversed = (): void => give(columnShares.readFrom(page.location.search));
    page.addEventListener('popstate', traversed);
    return () => page.removeEventListener('popstate', traversed);
  }, [page]);

  return {
    resized: ({shares}: Resized) => keepResized(shares)
  };
};
