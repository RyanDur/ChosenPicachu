import {useCallback, useMemo} from 'react';
import {is, maybe} from '@ryandur/sand';
import {arrangements} from '@components/DragSortableTable/model';
import {useDecodedSearchParams} from '@navigation/search-params';
import {landedEntry} from './landedEntry';
import {orderedBy} from './orderedBy';
import {rowOrder} from './rowOrder';

export const useRowOrder = () => {
  const {[rowOrder.name]: written, [orderedBy.name]: ordered, keep} = useDecodedSearchParams({
    [rowOrder.name]: rowOrder.decoder,
    [orderedBy.name]: orderedBy.decoder
  });
  const order = useMemo(() => rowOrder.seatedFrom(maybe(written)), [written]);
  const keepLanding = useCallback((landing: readonly string[]) =>
    keep({[rowOrder.name]: rowOrder.writtenFrom(landing)},
      {without: [orderedBy.name], state: landedEntry.stamp}), [keep]);
  const keepCarriedHome = useCallback((standing: readonly string[]) => {
    if (is(ordered)) {
      keepLanding(standing);
    }
  }, [keepLanding, ordered]);
  const keepFramedLanding = useCallback((landing: readonly string[]) => {
    if (arrangements.reordered(order, landing) || is(ordered)) {
      keep({[rowOrder.name]: rowOrder.writtenFrom(landing)}, {without: [orderedBy.name]});
    }
  }, [keep, order, ordered]);
  return {order, keepLanding, keepCarriedHome, keepFramedLanding};
};
