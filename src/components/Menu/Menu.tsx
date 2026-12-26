import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {usePopoverClosing} from '@page/popoverClosing';
import './Menu.css';

export const Menu: FC<Omit<ComponentProps<'menu'>, 'ref' | 'onBeforeToggle'>> = ({className, ...menu}) => {
  const closing = usePopoverClosing();
  return <menu {...menu} ref={closing.ref} className={classes.of('menu', className)}
    onBeforeToggle={closing.onBeforeToggle}/>;
};
