import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {classes, PropsWithClassName} from '@components';
import {CarriedLink} from '@navigation/carriedLink';
import {placeAddress} from '@navigation/searchParams';

type Props = PropsWithClassName<PropsWithChildren<{to: string; heading?: string; 'aria-current'?: 'page'}>>;

export const DemoLink: FC<Props> = ({to, heading, 'aria-current': ariaCurrent, className, children}) =>
  <CarriedLink className={classes.of(className, not(ariaCurrent) && 'signpost')}
    to={placeAddress.of({to, heading})} aria-current={ariaCurrent}>{children}</CarriedLink>;
