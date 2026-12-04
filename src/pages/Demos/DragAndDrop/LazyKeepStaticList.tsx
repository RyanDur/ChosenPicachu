import {FC, useReducer} from 'react';
import {dragSort} from './drag-sort';
import {dragSortChange} from './drag-sort-change';
import {dragSorting} from './drag-sorting';
import {KeepItem, MoveReport} from './items';
import './sortable-list.css';

type Props = {
  list: Set<string>;
};

export const LazyKeepStaticList: FC<Props> = ({list}) => {
  const [sort, dispatch] = useReducer(dragSort.reduce, {items: list, animated: false}, dragSort.initial);

  return <dragSorting.Provider value={[sort, dispatch]}>
    <ol aria-label="sortable list"
      onDragOver={event => {
        if (dragSort.accepts(sort.held)) event.preventDefault();
      }}
      onDrop={event => {
        if (dragSort.accepts(sort.held)) event.preventDefault();
      }}
      onDragLeave={() => dispatch(dragSortChange.leftTheList())}
      className="sortable-list reorderable padded contained">{
        sort.order.map((item, index) =>
          <KeepItem key={item} item={item}
            onDragOver={() => dispatch(dragSortChange.hovered(index))}
            className="item"/>)
      }</ol>
    <MoveReport/>
  </dragSorting.Provider>;
};
