import {FC, useSyncExternalStore} from 'react';
import {maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {ResultNote} from '@pages/Demos/Exhibit';
import {backCount} from './backCount';

const uncounted = 'an add, a removal, a move with the arrow keys and a chosen period each leave an earlier address '
  + 'to go back to. A drag leaves none.';

export const BackLine: FC = () => {
  const {navigation} = useEnvironment();
  const earlier = useSyncExternalStore(
    changed => maybe(navigation).map(history => {
      history.addEventListener('currententrychange', changed);
      return () => history.removeEventListener('currententrychange', changed);
    }).orElse(() => undefined),
    () => maybe(navigation).mBind(backCount.earlierOnThisDesk).orElse(undefined),
    () => undefined
  );
  return <ResultNote label="Back:">{maybe(earlier).map(backCount.said).orElse(uncounted)}</ResultNote>;
};
