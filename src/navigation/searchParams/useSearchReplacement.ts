import {useEffect} from 'react';
import {useLocation, useNavigate} from 'react-router';
import {keptScroll} from './keptScroll';

export const useSearchReplacement = (replacing: boolean, search: string): void => {
  const {pathname, hash} = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (replacing) void navigate({pathname, search, hash}, {...keptScroll, replace: true});
  }, [replacing, search, pathname, hash, navigate]);
};
