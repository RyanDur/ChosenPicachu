import {ComponentProps, FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {usePopoverClosing} from '@page/popoverClosing';
import './Menu.css';

export const Menu: FC<Omit<ComponentProps<'menu'>, 'ref'>> = ({className, onBeforeToggle, ...menu}) => {
  const closing = usePopoverClosing();
  return <menu {...menu} ref={closing.ref} className={classes.of('menu', className)} onBeforeToggle={event => {
    maybe(onBeforeToggle).map(toggling => toggling(event));
    closing.onBeforeToggle(event);
  }}/>;
};
