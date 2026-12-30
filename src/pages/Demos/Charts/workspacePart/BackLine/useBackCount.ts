import {maybe} from '@ryandur/sand';
import {useHydration} from '@components';
import {useEnvironment} from '@environment';
import {backCount} from './backCount';

export const useBackCount = (): string => {
  const {navigation} = useEnvironment();
  const hydrated = useHydration();
  return hydrated ? maybe(navigation).map(backCount.toldFor).orElse(backCount.uncounted) : backCount.uncounted;
};
