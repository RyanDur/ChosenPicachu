import {useEffect} from 'react';
import {pageNaming} from './pageNaming';
import {usePageNameDispatch} from './usePageNameDispatch';

export const usePageNaming = (name: string): void => {
  const dispatch = usePageNameDispatch();
  useEffect(() => dispatch(pageNaming.named({name})), [dispatch, name]);
};
