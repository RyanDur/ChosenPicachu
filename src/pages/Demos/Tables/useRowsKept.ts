import {useCallback, useEffect} from 'react';
import {useLocation} from 'react-router';
import {RowLanded, RowMoved} from '@components/DragSortableTable';
import {arrangements} from '@components/DragSortableTable/model';
import {useMarketDispatch} from '../Market/Trading';
import {useReaderArrived} from './useReaderArrived';
import {useRowOrder} from './useRowOrder';
import {useRowsTraversed} from './useRowsTraversed';

export const useRowsKept = () => {
  const dispatch = useMarketDispatch();
  const {order, keepLanding} = useRowOrder();

  const {key} = useLocation();
  const arrived = useReaderArrived();

  useEffect(() => {
    if (arrived) {
      dispatch(arrangements.rowsGiven(order));
    }
  }, [dispatch, order, arrived, key]);

  useRowsTraversed(useCallback(traversed => dispatch(arrangements.rowsGiven(traversed)), [dispatch]));

  return {
    moved: ({row, to, standing}: RowMoved) => dispatch(arrangements.rowMoved(row, to, standing)),
    landed: ({standing: landing}: RowLanded) => keepLanding(landing)
  };
};
