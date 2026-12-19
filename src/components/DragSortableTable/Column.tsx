import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {useTableRead} from './useTableRead';
import {looks, shares, tableReads} from './model';
import './Header.css';

export const Column: FC<ComponentProps<'th'> & {column: string}> = ({column, className, children, ...th}) => {
  const {sorted, data} = useTableRead(tableReads.columnNamed(column))
    .orElse(tableReads.unknownColumn(column));
  const width = useTableRead(tableReads.widthOfColumn(column));

  return <th {...th}
    data-column={column}
    className={classes.of(className, ...looks.headerCell, ...looks.headerNeeds(false, width))}
    scope="col"
    aria-label={data.label}
    aria-sort={sorted}
    style={{'--share': width.map(shares.width).orElse(undefined)}}>
    <span className="ellipsis">{data.label}</span>
    {children}
  </th>;
};
