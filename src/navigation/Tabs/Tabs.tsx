import {FC, PropsWithChildren} from 'react';
import {classes, PropsWithClassName} from '@components';
import './Tabs.css';

type Props = PropsWithChildren<PropsWithClassName<{label: string}>>;

export const Tabs: FC<Props> = ({label, className, children}) =>
  <nav aria-label={label} className={classes.of('tabs backdrop backdrop-above contained swipe-scrolled', className)}>
    <ul className="tab-list">{children}</ul>
  </nav>;
