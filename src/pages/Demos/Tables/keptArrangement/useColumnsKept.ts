import {useCallback, useEffect} from 'react';
import {useLocation} from 'react-router';
import {ColumnLanded, ColumnMoved} from '@components/DragSortableTable/arranging';
import {arrangements} from '@components/DragSortableTable/model';
import {useMarketDispatch} from '@components/market/Trading';
import {useColumnOrder} from './useColumnOrder';
import {useColumnsTraversed} from './useColumnsTraversed';
import {useReaderArrived} from './useReaderArrived';

export const useColumnsKept = () => {
  const dispatch = useMarketDispatch();
  const {order, keepLanding} = useColumnOrder();

  const {key} = useLocation();
  const arrived = useReaderArrived();

  useEffect(() => {
    if (arrived) {
      dispatch(arrangements.columnsGiven({columns: order}));
    }
  }, [dispatch, order, arrived, key]);

  useColumnsTraversed(useCallback(traversed => dispatch(arrangements.columnsGiven({columns: traversed})), [dispatch]));

  return {
    moved: ({column, to}: ColumnMoved) => dispatch(arrangements.columnMoved({column, to})),
    landed: ({order: landing}: ColumnLanded) => keepLanding(landing)
  };
};
