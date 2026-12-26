import {ComponentProps, FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {usePopoverClosing} from '@page';
import './Menu.css';

export const Menu: FC<ComponentProps<'menu'>> = ({className, onBeforeToggle, ...menu}) => {
  const closesOnBackAndForward = usePopoverClosing();
  return <menu {...menu} className={classes.of('menu', className)} onBeforeToggle={event => {
    closesOnBackAndForward(event);
    maybe(onBeforeToggle).map(toggling => toggling(event));
  }}/>;
};
