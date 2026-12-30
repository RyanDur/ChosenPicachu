import {useEffect} from 'react';
import {usePage} from '@page/pageWindow';
import {rowOrder} from '../rowOrder';

export const useRowsTraversed = (traversed: (order: readonly string[]) => void): void => {
  const page = usePage();
  useEffect(() => {
    const landed = (): void => traversed(rowOrder.readFrom(page.location.search));
    page.addEventListener('popstate', landed);
    return () => page.removeEventListener('popstate', landed);
  }, [page, traversed]);
};
