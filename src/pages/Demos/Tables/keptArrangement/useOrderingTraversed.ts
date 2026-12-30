import {useEffect} from 'react';
import {Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {usePage} from '@page/pageWindow';
import {orderedBy} from '../ordering';

export const useOrderingTraversed = (traversed: (ordering: Maybe<Sort>) => void): void => {
  const page = usePage();
  useEffect(() => {
    const landed = (): void => traversed(orderedBy.readFrom(page.location.search));
    page.addEventListener('popstate', landed);
    return () => page.removeEventListener('popstate', landed);
  }, [page, traversed]);
};
