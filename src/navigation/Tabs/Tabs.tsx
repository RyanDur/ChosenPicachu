import {FC, PropsWithChildren} from 'react';
import {classes, PropsWithClassName} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import './Tabs.css';

type Tab = {
  display: string;
  param: string;
  to: string;
  leaving?: readonly string[];
};

type Props = PropsWithChildren<PropsWithClassName<{
  current?: string;
  'aria-current'?: 'page' | 'true';
  tabs: Tab[];
  label: string;
  id?: string;
}>>;

export const Tabs: FC<Props> = ({tabs, id, label, current, 'aria-current': ariaCurrent = 'page', className, children}) =>
  <nav aria-label={label} id={id} className={classes.of('tabs backdrop backdrop-above contained swipe-scrolled', className)}>
    <ul className="tab-list">{tabs.map(({param, display, to, leaving}) =>
      <li className="tab tab-path bold field attentive backdrop-underlined" key={param}>
        <CarriedLink to={to} leaving={leaving} preventScrollReset
          aria-current={current === param ? ariaCurrent : undefined}
          className="path">{display}</CarriedLink>
      </li>
    )}</ul>
    {children}
  </nav>;
