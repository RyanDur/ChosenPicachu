import {useCallback, useMemo} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {landedEntry} from './landedEntry';
import {columnSort} from '../ordering';

export const useColumnSort = () => {
  const {[columnSort.name]: addressed, keep} = useDecodedSearchParams({[columnSort.name]: columnSort.decoder});
  const ordering = useMemo(() => maybe(addressed).mBind(columnSort.of), [addressed]);
  const written = ordering.map(columnSort.writtenFrom).orElse(undefined);
  const kept = useCallback((chosen: Maybe<Sort>, options: {state?: unknown} = {}) => {
    if (chosen.map(columnSort.writtenFrom).orElse('') === ordering.map(columnSort.writtenFrom).orElse('')) return;
    chosen.either(
      sort => keep({[columnSort.name]: columnSort.writtenFrom(sort)}, options),
      () => keep({}, {...options, without: [columnSort.name]})
    );
  }, [keep, ordering]);
  const keepChosen = useCallback((chosen: Maybe<Sort>) => kept(chosen, {state: landedEntry.stamp}), [kept]);
  const keepFramedChosen = useCallback((chosen: Maybe<Sort>) => kept(chosen), [kept]);
  return {ordering, written, keepChosen, keepFramedChosen};
};
