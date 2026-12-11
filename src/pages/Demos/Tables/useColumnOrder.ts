import {useCallback, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {columnOrder} from './columnOrder';
import {landedEntry} from './landedEntry';

export const useColumnOrder = () => {
  const {[columnOrder.name]: written, keep} = useDecodedSearchParams({[columnOrder.name]: columnOrder.decoder});
  const order = useMemo(() => columnOrder.seatedFrom(maybe(written)), [written]);
  const keepLanding = useCallback((landing: readonly string[]) =>
    keep({[columnOrder.name]: columnOrder.writtenFrom(landing)}, {state: landedEntry.stamp}), [keep]);
  const keepFramedLanding = useCallback((landing: readonly string[]) =>
    keep({[columnOrder.name]: columnOrder.writtenFrom(landing)}), [keep]);
  return {order, keepLanding, keepFramedLanding};
};
