import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {HeaderEvents, tableContexts} from './tableContexts';
import {useTableRead} from './useTableRead';
import {tableReads} from './model';
import {placing} from './placing';

export const Headers: FC<ComponentProps<'tr'> & HeaderEvents> = ({onColumnMoved, onSorted, className, children, ...tr}) => {
  const order = useTableRead(tableReads.order);

  return <tableContexts.Header.Provider value={{onColumnMoved, onSorted}}>
    <tr {...tr} className={classes.of('row', className)}>{placing.placed(children, order, 'column')}</tr>
  </tableContexts.Header.Provider>;
};
