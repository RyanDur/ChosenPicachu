import {maybe} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePage} from '@page/pageWindow';
import {backCount} from './backCount';

export const useBackWords = (): string => {
  const {navigation} = usePage();
  const hydrated = useHydration();
  return hydrated ? maybe(navigation).map(backCount.toldFor).orElse(backCount.uncounted) : backCount.uncounted;
};
