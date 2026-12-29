import {useContext, useEffect} from 'react';
import {PageNameDispatchContext} from './pageNameDispatchContext';
import {pageNaming} from './pageNaming';

export const usePageNaming = (name: string): void => {
  const dispatch = useContext(PageNameDispatchContext);
  useEffect(() => dispatch(pageNaming.named({name})), [dispatch, name]);
};
