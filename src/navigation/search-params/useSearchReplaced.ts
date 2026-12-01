import {useEffect} from 'react';
import {useLocation, useNavigate} from 'react-router';
import {keepingThePlace} from './keeping-the-place';

export const useSearchReplaced = (replacing: boolean, search: string): void => {
  const {pathname, hash} = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (replacing) void navigate({pathname, search, hash}, {...keepingThePlace, replace: true});
  }, [replacing, search, pathname, hash, navigate]);
};
