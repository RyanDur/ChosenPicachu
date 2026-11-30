import {FC} from 'react';
import {Link, useHref, useLocation} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';

export const LinkLine: FC = () => {
  const {origin} = useEnvironment();
  const {pathname, search} = useLocation();
  const here = useHref({pathname, search});
  const hydrated = useHydrated();
  const shown: Maybe<string> = hydrated ? maybe(origin) : nothing();
  return shown.map(site => <p key={site} className="paragraph">
    <strong className="bold">The link to this desk:</strong> <Link className="broken-anywhere"
      to={{pathname, search}}>{`${site}${here}`}</Link>. Anyone who opens it sees these charts in this order. So
    does a bookmark of it.
  </p>).orNull();
};
