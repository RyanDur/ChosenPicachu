import {FC, PropsWithChildren, useReducer} from 'react';
import {classes} from '@components';
import {dragSort} from './drag-sort';
import {dragSortChange} from './drag-sort-change';
import {dragSorting} from './drag-sorting';
import {crossing} from './crossing';
import {itemSlide} from './itemSlide';
import {dropTarget, HideItem} from './items';
import './sortable-list.css';

type Props = {
  list: Set<string>;
};

export const HidingList: FC<PropsWithChildren<Props>> = ({list, children}) => {
  const [sort, dispatch] = useReducer(dragSort.reduce, {items: list}, dragSort.initial);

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
        sort.order.map((item, index) => {
          const slide = itemSlide(sort.slideStarts, item);
          return <HideItem key={item} item={item}
            className={classes.of('item', slide.className())}
            style={slide.startingPlace()}
            onAnimationEnd={() => dispatch(dragSortChange.slid({item}))}
            onDragOver={crossing.over(sort.held, sort.order)(item, index, () =>
              dispatch(dragSortChange.crossed({at: index})))}/>;
        })
      }</ol>
    {children}
  </dragSorting.Provider>;
};
