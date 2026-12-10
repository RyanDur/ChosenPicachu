import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {looks} from './model';

export const PlainRowHeader: FC<ComponentProps<'th'> & {column: string; label: string}> = ({label, className, column: _placedBy, ...th}) =>
  <th {...th} scope="row" aria-label={label} className={classes.of(className, ...looks.rowHeaderCell, ...looks.cellNeeds)}>{label}</th>;
