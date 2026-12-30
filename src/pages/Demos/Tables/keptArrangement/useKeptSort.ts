import {useCallback, useEffect, useEffectEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {Sorted} from '@components/DragSortableTable/arranging';
import {Sort} from '@components/DragSortableTable/model';
import {useMarketDispatch, useMarketRead} from '@components/market/Trading';
import {columnSort} from '../ordering';
import {useColumnSort} from './useColumnSort';
import {useSortTraversal} from './useSortTraversal';

export const useKeptSort = () => {
  const dispatch = useMarketDispatch();
  const {ordering, keepChosen} = useColumnSort();
  const showing = useMarketRead(state => state.arrangement.sort);

  const given = useEffectEvent((chosen: Maybe<Sort>): void => {
    columnSort.given(chosen, showing).map(dispatch);
  });
  useEffect(() => given(ordering), [ordering]);
  useSortTraversal(useCallback(traversed => {
    columnSort.given(traversed, showing).map(dispatch);
  }, [dispatch, showing]));

  return {
    sorted: ({column, direction}: Sorted): void => keepChosen(direction.map(chosen => ({column, direction: chosen})))
  };
};
