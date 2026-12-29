import {FC, PropsWithChildren} from 'react';
import {MomentKey} from './calendar';
import {recordAddress} from './recordAddress';
import {CarriedLink} from '@navigation/carriedLink';

export const MomentLink: FC<PropsWithChildren<{to: MomentKey}>> = ({to, children}) =>
  <CarriedLink className="signpost" to={recordAddress.ofMoment(to)}>{children}</CarriedLink>;
