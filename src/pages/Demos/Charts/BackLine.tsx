import {FC, useSyncExternalStore} from 'react';
import {maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {ResultNote} from '@pages/Demos/Exhibit';
import {backCount} from './backCount';

export const BackLine: FC = () => {
  const {navigation} = useEnvironment();
  const told = useSyncExternalStore(
    changed => maybe(navigation).map(entries => {
      entries.addEventListener('currententrychange', changed);
      return () => entries.removeEventListener('currententrychange', changed);
    }).orElse(() => undefined),
    () => backCount.toldFor(navigation),
    () => backCount.toldFor()
  );
  return <ResultNote label="Back:">{told}</ResultNote>;
};
