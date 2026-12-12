import {ComponentProps, FC, PointerEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {HeaderEvents, tableContexts} from './tableContexts';
import {useTableRead} from './useTableRead';
import {PointerSizing, shares, tableActions, tableReads} from './model';
import {placing} from './placing';
import {useResizeDispatch} from './useResizeDispatch';

const stillCapturedIn = (row: HTMLTableRowElement) => ({column, pointerId}: PointerSizing): boolean =>
  [...row.querySelectorAll('button')]
    .some(button => maybe(button.getAttribute('aria-label')).map(shares.namesHandleOf(column)).orElse(false)
      && button.hasPointerCapture(pointerId));

export const Headers: FC<ComponentProps<'tr'> & HeaderEvents> = ({
  onColumnMoved,
  onColumnLanded,
  onSorted,
  onColumnResized,
  className,
  children,
  ...tr
}) => {
  const order = useTableRead(tableReads.order);
  const holder = useTableRead(tableReads.pointerHolder);
  const dispatch = useResizeDispatch(onColumnResized);

  const takeOverLostHold = (event: PointerEvent<HTMLTableRowElement>): void => {
    shares.lostHolder(holder, event.pointerId, stillCapturedIn(event.currentTarget))
      .map(lost => dispatch(tableActions.handleReleased(lost.column, lost.pointerId)));
  };

  return <tableContexts.Header.Provider value={{onColumnMoved, onColumnLanded, onSorted, onColumnResized}}>
    <tr {...tr} className={classes.of('row', className)} onPointerDownCapture={takeOverLostHold}>
      {placing.placed(children, order, 'column')}
    </tr>
  </tableContexts.Header.Provider>;
};
