import {useCallback, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {landedEntry} from './landedEntry';
import {orderedBy} from './orderedBy';
import {rowOrder} from './rowOrder';

export const useRowOrder = () => {
  const {[rowOrder.name]: written, keep} = useDecodedSearchParams({[rowOrder.name]: rowOrder.decoder});
  const order = useMemo(() => rowOrder.seatedFrom(maybe(written)), [written]);
  const keepLanding = useCallback((landing: readonly string[]) =>
    keep({[rowOrder.name]: rowOrder.writtenFrom(landing)},
      {without: [orderedBy.name], state: landedEntry.stamp}), [keep]);
  const keepFramedLanding = useCallback((landing: readonly string[]) =>
    keep({[rowOrder.name]: rowOrder.writtenFrom(landing)}, {without: [orderedBy.name]}), [keep]);
  return {order, keepLanding, keepFramedLanding};
};
