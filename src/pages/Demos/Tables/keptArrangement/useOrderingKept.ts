import {useCallback, useEffect, useEffectEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {Sorted} from '@components/DragSortableTable/arranging';
import {Sort} from '@components/DragSortableTable/model';
import {useMarketDispatch, useMarketRead} from '@components/market/Trading';
import {orderedBy} from '../ordering';
import {useOrderedBy} from './useOrderedBy';
import {useOrderingTraversed} from './useOrderingTraversed';

export const useOrderingKept = () => {
  const dispatch = useMarketDispatch();
  const {ordering, keepChosen} = useOrderedBy();
  const showing = useMarketRead(state => state.arrangement.sort);

  const given = useEffectEvent((chosen: Maybe<Sort>): void => {
    orderedBy.given(chosen, showing).map(dispatch);
  });
  useEffect(() => given(ordering), [ordering]);
  useOrderingTraversed(useCallback(traversed => {
    orderedBy.given(traversed, showing).map(dispatch);
  }, [dispatch, showing]));

  return {
    sorted: ({column, direction}: Sorted): void => keepChosen(direction.map(chosen => ({column, direction: chosen})))
  };
};
