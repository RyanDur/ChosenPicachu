import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {selfMeasures} from './measurement';
import {useTableMeasures} from './sortableTable';
import './Table.css';
import './SortableTable.css';

export const Table: FC<Omit<ComponentProps<'table'>, 'onPointerDownCapture'>> = ({className, children, ...table}) => {
  const {measure} = useTableMeasures();

  return <table {...table}
    className={classes.of('sortable', 'fancy-table', 'apportioned', 'hide', 'animated', className)}
    onPointerDownCapture={({currentTarget}) => measure(selfMeasures.table(currentTarget))}>
    {children}
  </table>;
};
