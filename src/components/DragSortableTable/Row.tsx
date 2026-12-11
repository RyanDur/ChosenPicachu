import {classes} from '@components';
import {ComponentProps, FC} from 'react';
import {useTableRead} from './useTableRead';
import {tableReads} from './model';
import {placing} from './placing';

export const Row: FC<ComponentProps<'tr'>> = ({className, children, ...tr}) => {
  const order = useTableRead(tableReads.order);

  return <tr {...tr} className={classes.of('row', className, 'hover-approached')}>
    {placing.placed(children, order, 'column')}
  </tr>;
};
