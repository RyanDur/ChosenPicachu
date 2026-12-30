import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {useTableRead, useMeasuringRef} from './sortableTable';
import {selfMeasures} from './measurement';
import {looks, shares, tableReads} from './model';
import './ColumnHeader.css';

export const Column: FC<ComponentProps<'th'> & {column: string}> = ({column, className, children, ...th}) => {
  const {sorted, data} = useTableRead(tableReads.columnNamed(column))
    .orElse(tableReads.unknownColumn(column));
  const width = useTableRead(tableReads.widthOfColumn(column));
  const measuredHeader = useMeasuringRef(selfMeasures.header, column);

  return <th {...th} ref={measuredHeader}
    data-column={column}
    className={classes.of(className, 'header-cell cell', ...looks.headerNeeds(false, width))}
    scope="col"
    aria-label={data.label}
    aria-sort={sorted}
    style={{'--share': width.map(shares.width).orElse(undefined)}}>
    <span className="ellipsis">{data.label}</span>
    {children}
  </th>;
};
