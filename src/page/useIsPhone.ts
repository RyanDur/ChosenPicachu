import {useMemo, useSyncExternalStore} from 'react';
import {phoneLayout} from './phoneLayout';
import {usePage} from './usePage';

const notWhileThePageIsBuilt = (): boolean => false;

export const useIsPhone = (): boolean => {
  const page = usePage();
  const layout = useMemo(() => phoneLayout(page), [page]);
  return useSyncExternalStore(layout.changes, layout.isOn, notWhileThePageIsBuilt);
};
