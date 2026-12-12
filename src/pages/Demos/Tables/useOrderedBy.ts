import {useCallback, useMemo} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {useDecodedSearchParams} from '@navigation/search-params';
import {landedEntry} from './landedEntry';
import {orderedBy} from './orderedBy';

export const useOrderedBy = () => {
  const {[orderedBy.name]: written, keep} = useDecodedSearchParams({[orderedBy.name]: orderedBy.decoder});
  const ordering = useMemo(() => maybe(written).mBind(orderedBy.sortIn), [written]);
  const kept = useCallback((chosen: Maybe<Sort>, options: {state?: unknown} = {}) => {
    if (chosen.map(orderedBy.writtenFrom).orElse('') === ordering.map(orderedBy.writtenFrom).orElse('')) return;
    chosen.either(
      sort => keep({[orderedBy.name]: orderedBy.writtenFrom(sort)}, options),
      () => keep({}, {...options, without: [orderedBy.name]})
    );
  }, [keep, ordering]);
  const keepChosen = useCallback((chosen: Maybe<Sort>) => kept(chosen, {state: landedEntry.stamp}), [kept]);
  const keepFramedChosen = useCallback((chosen: Maybe<Sort>) => kept(chosen), [kept]);
  return {ordering, keepChosen, keepFramedChosen};
};
