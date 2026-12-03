import {FC} from 'react';
import {useHref} from 'react-router';
import {CarriedLink} from '@navigation/carried-link';
import {useDeskLink} from './useDeskLink';
import {useDeskAddress} from './useDeskAddress';

export const LinkLine: FC = () => {
  const desk = useDeskAddress();
  const link = useDeskLink().orElse(useHref(desk.address));
  return <>
    <dt className="desk-term bold">The link to this desk:</dt> <dd className="desk-says">
      <CarriedLink className="broken-anywhere signpost" to={desk} preventScrollReset>{link}</CarriedLink>. Anyone who opens it sees
      these charts in this order. So does a bookmark of it.
    </dd>
  </>;
};
