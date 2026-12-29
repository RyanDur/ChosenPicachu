import {ComponentProps, DragEventHandler, FC} from 'react';
import {classes} from '@components';
import {usePagePaints} from '@page/pagePaints';
import {dragSort} from '../../dragSort';
import {dragSortChange} from '../../dragSortChange';
import {useDragSort} from '../../useDragSort';
import {useDragSortDispatch} from './useDragSortDispatch';
import {Grip} from './Grip';
import {dropTarget} from '../dropTarget';
import './SortableItem.css';
import '../../fading.css';

type Props = Omit<ComponentProps<'li'>, 'onDragOver'> & {
  item: string;
  onDragOver?: DragEventHandler<HTMLElement>;
};

export const SortableItem: FC<Props> = ({item, className, onDragOver, ...li}) => {
  const {held, gripped} = useDragSort();
  const dispatch = useDragSortDispatch();
  const paints = usePagePaints();
  const grippedHere = gripped.map(pressed => pressed === item).orElse(false);
  const fadedWhileHeld = held.map(lifted => lifted.pictureTaken && lifted.item === item).orElse(false);

  return <li {...li}
    className={classes.of('draggable', 'soft-cornered', 'field', 'hairline-outline', 'handle-raised',
      fadedWhileHeld && 'left-behind', className)}
    onDragStart={event => {
      if (event.target === event.currentTarget) {
        // Safari on a phone ends a drag that carries no data
        event.dataTransfer.setData('text/plain', item);
        event.dataTransfer.effectAllowed = 'move';
        dispatch(dragSortChange.lifted({item}));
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
