import {FC, PropsWithChildren} from 'react';
import {MomentKey} from './calendar';
import {recordAddress} from './addresses';
import {CarriedLink} from '@navigation/search-params';

export const MomentLink: FC<PropsWithChildren<{to: MomentKey}>> = ({to, children}) =>
  <CarriedLink className="signpost" to={recordAddress.ofMoment(to)}>{children}</CarriedLink>;
