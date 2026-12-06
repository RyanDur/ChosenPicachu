import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import './Menu.css';

export const Menu: FC<ComponentProps<'menu'>> = ({className, ...menu}) =>
  <menu {...menu} className={classes.of('menu', className)}/>;
