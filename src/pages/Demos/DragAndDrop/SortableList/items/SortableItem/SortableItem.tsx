import {ComponentProps, DragEventHandler, FC} from 'react';
import {classes} from '@components';
import {usePagePaints} from '@page/pagePaints';
import {dragSort, dragSortChange, useDragSort} from '../../../dragSort';
import {useDragSortDispatch} from './useDragSortDispatch';
import {Grip} from './Grip';
import {dropTarget} from '../dropTarget';
import './SortableItem.css';
import '../../../LeftBehindItem.css';

type Props = Omit<ComponentProps<'li'>, 'onDragOver'> & {
  item: string;
  onDragOver?: DragEventHandler<HTMLElement>;
};

export const SortableItem: FC<Props> = ({item, className, onDragOver, ...li}) => {
  const sort = useDragSort();
  const dispatch = useDragSortDispatch();
  const paints = usePagePaints();

  return <li {...li}
    className={classes.of('draggable', 'soft-cornered', 'field', 'hairline-outline', 'handle-raised',
      dragSort.isLeftBehind(sort, item) && 'left-behind', className)}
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
      if (dragSort.accepts(sort.held)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        onDragOver?.(event);
      }
    }}
    onDrop={dropTarget.acceptsHeldItem(sort.held)}
    onDragEnd={() => dispatch(dragSortChange.released())}
    draggable={dragSort.isGripped(sort, item)}>
    <Grip item={item}/>
    <span className="value display-figure">{item}</span>
  </li>;
};
