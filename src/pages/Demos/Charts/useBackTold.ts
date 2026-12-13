import {useSyncExternalStore} from 'react';
import {maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {backCount} from './backCount';

export const useBackTold = (): string => {
  const {navigation} = useEnvironment();
  return useSyncExternalStore(
    changed => maybe(navigation).map(session => {
      session.addEventListener('currententrychange', changed);
      return () => session.removeEventListener('currententrychange', changed);
    }).orElse(() => undefined),
    () => maybe(navigation).map(backCount.toldFor).orElse(backCount.uncounted),
    () => backCount.uncounted
  );
};
