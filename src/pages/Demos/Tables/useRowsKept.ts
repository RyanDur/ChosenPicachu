import {useEffect} from 'react';
import {useLocation} from 'react-router';
import {RowMoved} from '@components/DragSortableTable';
import {arrangements} from '@components/DragSortableTable/model';
import {useMarketDispatch} from '../Market/Trading';
import {useReaderArrived} from './useReaderArrived';
import {useRowOrder} from './useRowOrder';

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

  return {
    moved: ({row, to, standing}: RowMoved) => {
      dispatch(arrangements.rowMoved(row, to, standing));
      keepLanding(arrangements.movedTo(standing, row, to));
    }
  };
};
