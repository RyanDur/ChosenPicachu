import {useEffect, useEffectEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {ColumnWidths} from '@components/DragSortableTable/model';
import {columnShares} from '../columnShares';

// React can miss a resize that Back undoes before it is drawn, so its address reads stay as they were
export const useSharesTraversed = (onShares: (given: Maybe<ColumnWidths>) => void): void => {
  const page = usePage();
  const traversed = useEffectEvent(onShares);
  useEffect(() => {
    const landed = (): void => traversed(columnShares.readFrom(page.location.search));
    page.addEventListener('popstate', landed);
    return () => page.removeEventListener('popstate', landed);
  }, [page]);
};
