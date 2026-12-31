import {useCallback, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {ColumnWidths} from '@components/DragSortableTable/model';
import {columnShares} from '../columnShares';
import {landedEntry} from './landedEntry';

export const useColumnShares = () => {
  const {[columnShares.name]: addressed, keep} = useDecodedSearchParams({[columnShares.name]: columnShares.decoder});
  const given = useMemo(() => columnShares.givenFrom(maybe(addressed)), [addressed]);
  const written = given.map(columnShares.writtenFrom).orElse(undefined);
  const keepResized = useCallback((resized: ColumnWidths) =>
    keep({[columnShares.name]: columnShares.writtenFrom(resized)}, {state: landedEntry.stamp}), [keep]);
  const keepFramedResized = useCallback((resized: string) => keep({[columnShares.name]: resized}), [keep]);
  return {given, written, keepResized, keepFramedResized};
};
