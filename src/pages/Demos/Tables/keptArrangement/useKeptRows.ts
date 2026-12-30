import {useCallback, useEffect} from 'react';
import {useLocation} from 'react-router';
import {not} from '@ryandur/sand';
import {RowCarriedHome, RowLanded, RowMoved} from '@components/DragSortableTable/sortableTable';
import {arrangements} from '@components/DragSortableTable/model';
import {useMarketDispatch, useMarketRead} from '@components/market/Trading';
import {useReaderArrival} from './useReaderArrival';
import {useRowOrder} from './useRowOrder';
import {useRowTraversal} from './useRowTraversal';

export const useKeptRows = () => {
  const dispatch = useMarketDispatch();
  const {order, keepLanding, keepCarriedHome} = useRowOrder();
  const sort = useMarketRead(({arrangement}) => arrangement.sort);

  const {key} = useLocation();
  const arrived = useReaderArrival();

  useEffect(() => {
    if (arrived) {
      dispatch(arrangements.rowsGiven({rows: order}));
    }
  }, [dispatch, order, arrived, key]);

  useRowTraversal(useCallback(traversed => dispatch(arrangements.rowsGiven({rows: traversed})), [dispatch]));

  return {
    moved: ({row, to, standing}: RowMoved) => dispatch(arrangements.rowMoved({row, to, standing})),
    landed: ({standing: landing}: RowLanded) => keepLanding(landing),
    carriedHome: ({standing}: RowCarriedHome) => {
      if (not(sort)) {
        keepCarriedHome(standing);
      }
    }
  };
};
