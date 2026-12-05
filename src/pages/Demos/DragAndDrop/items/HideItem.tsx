import {FC} from 'react';
import {classNames} from '@components';
import {usePagePaints} from '@page';
import {dragSort} from '../drag-sort';
import {dragSortChange} from '../drag-sort-change';
import {useDragSort} from '../useDragSort';
import {useDragSortDispatch} from '../useDragSortDispatch';
import {ItemProps} from './props';
import {Grip} from './Grip';
import {dropTarget} from './dropTarget';
import '../Item.css';
import '../fading.css';

export const HideItem: FC<ItemProps> = ({item, className, onDragOver, ...li}) => {
  const {held, pictureTaken, gripped} = useDragSort();
  const dispatch = useDragSortDispatch();
  const paints = usePagePaints();
  const grippedHere = gripped.map(pressed => pressed === item).orElse(false);
  const fadedWhileHeld = pictureTaken && held.map(lifted => lifted === item).orElse(false);

  return <li {...li}
    className={classNames('draggable', 'soft-cornered', 'field', 'hairline-outline', 'handle-raised',
      fadedWhileHeld && 'left-behind', className)}
    onDragStart={event => {
      if (event.target === event.currentTarget) {
        event.dataTransfer.effectAllowed = 'move';
        dispatch(dragSortChange.lifted(item));
        paints.requestAnimationFrame(() => dispatch(dragSortChange.pictureTaken()));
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
    <span className="value display-figure">{item}</span>
  </li>;
};
