import {ComponentProps, FC} from 'react';
import {classes} from '@components';

export const Entry: FC<ComponentProps<'li'>> = ({className, ...li}) =>
  <li {...li} className={classes.of('entry', className)}/>;
