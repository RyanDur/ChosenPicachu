import {FC, useReducer} from 'react';
import {dragSort} from './drag-sort';
import {dragSortChange} from './drag-sort-change';
import {dragSorting} from './drag-sorting';
import {crossing} from './crossing';
import {dropTarget, HideItem, MoveReport} from './items';
import './sortable-list.css';

type Props = {
  list: Set<string>;
};

export const HideStaticList: FC<Props> = ({list}) => {
  const [sort, dispatch] = useReducer(dragSort.reduce, {items: list, animated: false}, dragSort.initial);

  return <dragSorting.Provider value={[sort, dispatch]}>
    <ol aria-label="sortable list"
      onDragEnter={dropTarget.acceptsTheHeld(sort.held)}
      onDragOver={dropTarget.acceptsTheHeld(sort.held)}
      onDrop={event => {
        if (dragSort.accepts(sort.held)) {
          event.preventDefault();
          dispatch(dragSortChange.dropped());
        }
      }}
      className="sortable-list reorderable padded contained">{
        sort.order.map((item, index) =>
          <HideItem key={item} item={item}
            className="item"
            onDragOver={crossing.over(sort.held, sort.order)(item, index, neighborComesFirst =>
              dispatch(dragSortChange.crossed(index, neighborComesFirst)))}/>)
      }</ol>
    <MoveReport/>
  </dragSorting.Provider>;
};
