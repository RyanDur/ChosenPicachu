import {FC} from 'react';
import {CarriedLink} from '@navigation/carried-link';
import {ResultNote} from '@pages/Demos/Exhibit';
import {useDeskLink} from './useDeskLink';
import {useDeskAddress} from './useDeskAddress';

export const LinkLine: FC = () => {
  const {to, leaving} = useDeskAddress();
  const {shown} = useDeskLink();
  return <ResultNote label="The link to this desk:">
    <CarriedLink className="broken-anywhere signpost" to={to} leaving={leaving} preventScrollReset>{shown}</CarriedLink>.
    Anyone who opens it sees these charts in this order. So does a bookmark of it.
  </ResultNote>;
};
