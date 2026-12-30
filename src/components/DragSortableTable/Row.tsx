import {classes} from '@components';
import {ComponentProps, FC} from 'react';
import {useTableRead} from './sortableTable';
import {tableReads} from './model';
import {namedCells} from './namedCells';

export const Row: FC<ComponentProps<'tr'>> = ({className, children, ...tr}) => {
  const order = useTableRead(tableReads.order);

  return <tr {...tr} className={classes.of('row', className, 'hover-approached')}>
    {namedCells.inOrder(children, order, 'column')}
  </tr>;
};
