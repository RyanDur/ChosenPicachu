import {useCallback, useMemo} from 'react';
import {useDecodedSearchParams} from '@navigation/search-params';
import {columnOrder} from './columnOrder';
import {landedEntry} from './landedEntry';

export const useColumnOrder = () => {
  const {[columnOrder.name]: written, keep} = useDecodedSearchParams({[columnOrder.name]: columnOrder.decoder});
  const order = useMemo(() => columnOrder.read(written), [written]);
  const keepLanding = useCallback((landing: readonly string[]) =>
    keep({[columnOrder.name]: columnOrder.writtenFrom(landing)}, {state: landedEntry.stamp}), [keep]);
  return {order, keepLanding};
};
