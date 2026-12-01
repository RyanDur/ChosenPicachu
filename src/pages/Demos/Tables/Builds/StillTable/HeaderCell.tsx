import {ComponentProps, FC} from 'react';
import {classNames} from '@components';

export const HeaderCell: FC<ComponentProps<'th'>> = ({className, children, ...th}) =>
  <th {...th} scope="col" className={classNames(className, 'header-cell', 'cell', 'muted-rule-after', 'muted-bar-below')}>
    {children}
  </th>;
