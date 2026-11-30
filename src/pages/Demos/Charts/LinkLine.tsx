import {FC, Fragment} from 'react';
import {Link, useLocation} from 'react-router';
import {useDeskLink} from './useDeskLink';

export const LinkLine: FC = () => {
  const {pathname, search} = useLocation();
  return useDeskLink().map(link => <Fragment key={link}>
    <dt className="desk-term bold">The link to this desk:</dt> <dd className="desk-says">
      <Link className="broken-anywhere signpost" to={{pathname, search}} preventScrollReset>{link}</Link>. Anyone who opens it sees these charts in
      this order. So does a bookmark of it.
    </dd>
  </Fragment>).orNull();
};
