import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {usePage} from '@page';
import {backAndForward} from './backAndForward';
import {TheBackAndForward} from './theBackAndForward';

export const BackAndForwardContext: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const [times, dispatch] = useReducer(backAndForward.reduce, backAndForward.initial);
  // React can miss a move that Back undoes before it is drawn, so the forms' keys count the browser's own word of it
  useEffect(() => {
    const went = (): void => dispatch(backAndForward.went());
    page.addEventListener('popstate', went);
    return () => page.removeEventListener('popstate', went);
  }, [page]);
  return <TheBackAndForward.Provider value={times}>{children}</TheBackAndForward.Provider>;
};
