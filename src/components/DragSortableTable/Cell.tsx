import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {useTableRead} from './sortableTable';
import {tableReads, looks} from './model';
import './Motion.css';

export const Cell: FC<ComponentProps<'td'> & {column: string; row: string}> = ({column, row, className, children, ...td}) => {
  const motion = useTableRead(tableReads.motionOfCell(column, row));

  return <td {...td}
    className={classes.of('cell', className, 'ruled-cell', ...looks.motionStates(motion))}
    style={looks.placement(motion)}>
    {children}
  </td>;
};
