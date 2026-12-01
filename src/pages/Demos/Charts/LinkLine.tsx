import {FC} from 'react';
import {useHref, useLocation} from 'react-router';
import {addressQuery, CarriedLink, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {useDeskLink} from './useDeskLink';

export const LinkLine: FC = () => {
  const {pathname} = useLocation();
  const shown = {pathname, search: addressQuery.from(useSearchParamsOnceHydrated())};
  const link = useDeskLink().orElse(useHref(shown));
  return <>
    <dt className="desk-term bold">The link to this desk:</dt> <dd className="desk-says">
      <CarriedLink className="broken-anywhere signpost" to={pathname} preventScrollReset>{link}</CarriedLink>. Anyone who opens it sees
      these charts in this order. So does a bookmark of it.
    </dd>
  </>;
};
