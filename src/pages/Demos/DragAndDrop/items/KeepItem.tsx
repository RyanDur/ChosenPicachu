import {FC} from 'react';
import {classes} from '@components';
import {dragSort} from '../drag-sort';
import {dragSortChange} from '../drag-sort-change';
import {useDragSort} from '../useDragSort';
import {useDragSortDispatch} from '../useDragSortDispatch';
import {ItemProps} from './props';
import {Grip} from './Grip';
import {useLetterLook} from './useLetterLook';
import {dropTarget} from './dropTarget';
import '../Item.css';

export const KeepItem: FC<ItemProps> = ({item, className, onDragOver, ...li}) => {
  const {held, gripped} = useDragSort();
  const dispatch = useDragSortDispatch();
  const grippedHere = gripped.map(pressed => pressed === item).orElse(false);

  return <li {...li}
    className={classes.of('draggable', 'soft-cornered', 'field', 'hairline-outline', 'handle-raised', className)}
    onDragStart={event => {
      if (event.target === event.currentTarget) {
        event.dataTransfer.effectAllowed = 'move';
        dispatch(dragSortChange.lifted(item));
      }
    }}
    onDragOver={event => {
      if (dragSort.accepts(held)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        onDragOver?.(event);
      }
    }}
    onDrop={dropTarget.acceptsTheHeld(held)}
    onDragEnd={() => dispatch(dragSortChange.released())}
    draggable={grippedHere}>
    <Grip item={item}/>
    <span className={classes.of('value', useLetterLook())}>{item}</span>
  </li>;
};
