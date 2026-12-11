import {useEffect} from 'react';
import {useDecodedSearchParams} from '@navigation/search-params';
import {ColumnLanded, ColumnMoved} from '@components/DragSortableTable';
import {arrangements} from '@components/DragSortableTable/model';
import {useMarketDispatch} from '../Market/Trading';
import {columnOrder} from './columnOrder';

export const useColumnsKept = () => {
  const dispatch = useMarketDispatch();
  const {[columnOrder.name]: written, keep} = useDecodedSearchParams({[columnOrder.name]: columnOrder.decoder});

  useEffect(() => dispatch(arrangements.columnsArranged(columnOrder.columnsFrom(written))), [dispatch, written]);

  return {
    moved: ({column, to}: ColumnMoved) => dispatch(arrangements.columnMoved(column, to)),
    landed: ({order}: ColumnLanded) => {
      const landing = columnOrder.writtenFrom(order);
      keep({[columnOrder.name]: landing}, {replace: columnOrder.alreadyWritten(landing, written)});
    }
  };
};
