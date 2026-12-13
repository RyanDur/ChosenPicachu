import {FC, useSyncExternalStore} from 'react';
import {maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {ResultNote} from '@pages/Demos/Exhibit';
import {backCount} from './backCount';

export const BackLine: FC = () => {
  const {navigation} = useEnvironment();
  const told = useSyncExternalStore(
    changed => maybe(navigation).map(session => {
      session.addEventListener('currententrychange', changed);
      return () => session.removeEventListener('currententrychange', changed);
    }).orElse(() => undefined),
    () => maybe(navigation).map(backCount.toldFor).orElse(backCount.uncounted),
    () => backCount.uncounted
  );
  return <ResultNote label="Back:">{told}</ResultNote>;
};
