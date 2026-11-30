import {FC, Fragment} from 'react';
import {useLocation} from 'react-router';
import {DemoLink} from '@pages/Demos/DemoLink';
import {useDeskLink} from './useDeskLink';

export const LinkLine: FC = () => {
  const {pathname} = useLocation();
  return useDeskLink().map(link => <Fragment key={link}>
    <dt className="desk-term bold">The link to this desk:</dt> <dd className="desk-says">
      <DemoLink className="broken-anywhere" to={pathname}>{link}</DemoLink>. Anyone who opens it sees these charts in
      this order. So does a bookmark of it.
    </dd>
  </Fragment>).orNull();
};
