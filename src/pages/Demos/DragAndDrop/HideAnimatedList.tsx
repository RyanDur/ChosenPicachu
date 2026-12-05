import {FC, useReducer} from 'react';
import {classNames} from '@components';
import {dragSort} from './drag-sort';
import {dragSortChange} from './drag-sort-change';
import {dragSorting} from './drag-sorting';
import {crossing} from './crossing';
import {slideStarts} from './slide-starts';
import {dropTarget, HideItem, MoveReport} from './items';
import './sortable-list.css';

type Props = {
  list: Set<string>;
};

export const HideAnimatedList: FC<Props> = ({list}) => {
  const [sort, dispatch] = useReducer(dragSort.reduce, {items: list, animated: true}, dragSort.initial);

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
          const slideStart = slideStarts.underway(sort.slideStarts, item);
          return <HideItem key={item} item={item}
            className={classNames('item', slideStart.map(({again}) => again ? 'sliding-in-again' : 'sliding-in').orElse(''))}
            style={slideStart.map(({places}) => ({'--starts-places-right': places})).orElse({})}
            onAnimationEnd={() => dispatch(dragSortChange.slid(item))}
            onDragOver={crossing.over(sort.held, sort.order)(item, index, neighborComesFirst =>
              dispatch(dragSortChange.crossed(index, neighborComesFirst)))}/>;
        })
      }</ol>
    <MoveReport/>
  </dragSorting.Provider>;
};
