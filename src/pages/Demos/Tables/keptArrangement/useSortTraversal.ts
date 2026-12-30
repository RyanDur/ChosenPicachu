import {useEffect} from 'react';
import {Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {usePage} from '@page/pageWindow';
import {columnSort} from '../ordering';

export const useSortTraversal = (traversed: (ordering: Maybe<Sort>) => void): void => {
  const page = usePage();
  useEffect(() => {
    const landed = (): void => traversed(columnSort.readFrom(page.location.search));
    page.addEventListener('popstate', landed);
    return () => page.removeEventListener('popstate', landed);
  }, [page, traversed]);
};
