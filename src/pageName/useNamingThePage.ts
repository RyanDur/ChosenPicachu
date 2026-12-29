import {useContext, useEffect} from 'react';
import {pageNaming} from './pageNaming';

export const useNamingThePage = (name: string): void => {
  const dispatch = useContext(pageNaming.Namer);
  useEffect(() => dispatch(pageNaming.named({name})), [dispatch, name]);
};
