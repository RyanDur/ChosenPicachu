import {useCallback, useEffect, useEffectEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {Sorted} from '@components/DragSortableTable/sortableTable';
import {Sort} from '@components/DragSortableTable/model';
import {useMarketDispatch, useMarketRead} from '@components/market/Trading';
import {columnSort} from '../ordering';
import {useColumnSort} from './useColumnSort';
import {useSortTraversal} from './useSortTraversal';

export const useKeptSort = () => {
  const dispatch = useMarketDispatch();
  const {ordering, keepChosen} = useColumnSort();
  const showing = useMarketRead(state => state.arrangement.sort);

  const given = useEffectEvent((addressed: Maybe<Sort>): void => {
    columnSort.given(addressed, showing).map(dispatch);
  });
  useEffect(() => given(ordering), [ordering]);
  useSortTraversal(useCallback(traversed => {
    columnSort.given(traversed, showing).map(dispatch);
  }, [dispatch, showing]));

  return {
    chosen: ({column, direction}: Sorted): void => keepChosen(direction.map(picked => ({column, direction: picked})))
  };
};
