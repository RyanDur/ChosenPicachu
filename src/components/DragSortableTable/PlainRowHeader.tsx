import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {looks} from './model';

export const PlainRowHeader: FC<ComponentProps<'th'> & {column: string}> = ({className, children, column: _placedBy, ...th}) =>
  <th {...th} scope="row" className={classes.of(className, ...looks.rowHeaderCell, ...looks.cellNeeds)}>{children}</th>;
