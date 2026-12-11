import {useEffect} from 'react';
import {useLocation} from 'react-router';
import {useDecodedSearchParams} from '@navigation/search-params';
import {ColumnLanded, ColumnMoved} from '@components/DragSortableTable';
import {arrangements} from '@components/DragSortableTable/model';
import {useMarketDispatch} from '../Market/Trading';
import {columnOrder} from './columnOrder';
import {landedEntry} from './landedEntry';
import {useReaderArrived} from './useReaderArrived';

export const useColumnsKept = () => {
  const dispatch = useMarketDispatch();
  const {[columnOrder.name]: written, keep} = useDecodedSearchParams({[columnOrder.name]: columnOrder.decoder});

  const {key} = useLocation();
  const arrived = useReaderArrived();

  useEffect(() => {
    if (arrived) {
      dispatch(arrangements.columnsArranged(columnOrder.read(written)));
    }
  }, [dispatch, written, arrived, key]);

  return {
    moved: ({column, to}: ColumnMoved) => dispatch(arrangements.columnMoved(column, to)),
    landed: ({order}: ColumnLanded) =>
      keep({[columnOrder.name]: columnOrder.writtenFrom(order)}, {state: landedEntry.mark})
  };
};
