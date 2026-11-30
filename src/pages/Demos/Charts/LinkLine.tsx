import {FC} from 'react';
import {Link, useHref, useLocation} from 'react-router';
import {useHydrated} from '@components';
import {useDeskLink} from './useDeskLink';

export const LinkLine: FC = () => {
  const {pathname, search} = useLocation();
  const shown = {pathname, search: useHydrated() ? search : ''};
  const link = useDeskLink().orElse(useHref(shown));
  return <>
    <dt className="desk-term bold">The link to this desk:</dt> <dd className="desk-says">
      <Link className="broken-anywhere signpost" to={shown} preventScrollReset>{link}</Link>. Anyone who opens it sees
      these charts in this order. So does a bookmark of it.
    </dd>
  </>;
};
