import {useEffect} from 'react';
import {usePage} from '@page/pageWindow';
import {columnOrder} from '../columnOrder';

// React can miss a move that Back undoes before it is drawn, so its address reads stay as they were
export const useColumnsTraversed = (traversed: (order: readonly string[]) => void): void => {
  const page = usePage();
  useEffect(() => {
    const landed = (): void => traversed(columnOrder.readFrom(page.location.search));
    page.addEventListener('popstate', landed);
    return () => page.removeEventListener('popstate', landed);
  }, [page, traversed]);
};
