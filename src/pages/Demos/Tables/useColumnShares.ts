import {useCallback, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {ColumnWidths} from '@components/DragSortableTable/model';
import {columnShares} from './columnShares';
import {landedEntry} from './landedEntry';

export const useColumnShares = () => {
  const {[columnShares.name]: written, keep} = useDecodedSearchParams({[columnShares.name]: columnShares.decoder});
  const given = useMemo(() => columnShares.givenFrom(maybe(written)), [written]);
  const keepResized = useCallback((resized: ColumnWidths) =>
    keep({[columnShares.name]: columnShares.writtenFrom(resized)}, {state: landedEntry.stamp}), [keep]);
  const keepFramedResized = useCallback((resized: string) => keep({[columnShares.name]: resized}), [keep]);
  return {given, keepResized, keepFramedResized};
};
