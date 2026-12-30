import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {HeaderEvents, HeaderEventsContext, useTableRead} from './sortableTable';
import {tableReads} from './model';
import {namedCells} from './namedCells';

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

  return <HeaderEventsContext.Provider value={{onColumnMoved, onColumnLanded, onSorted, onColumnResized}}>
    <tr {...tr} className={classes.of('row', className)}>
      {namedCells.inOrder(children, order, 'column')}
    </tr>
  </HeaderEventsContext.Provider>;
};
