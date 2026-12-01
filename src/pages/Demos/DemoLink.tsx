import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {classNames, PropsWithClassName} from '@components';
import {CarriedLink, placeAddress} from '@navigation/search-params';

type Props = PropsWithClassName<PropsWithChildren<{to: string; heading?: string; 'aria-current'?: 'page'}>>;

export const DemoLink: FC<Props> = ({to, heading, 'aria-current': ariaCurrent, className, children}) =>
  <CarriedLink className={classNames(className, not(ariaCurrent) && 'signpost')}
    to={placeAddress({to, heading})} aria-current={ariaCurrent}>{children}</CarriedLink>;
