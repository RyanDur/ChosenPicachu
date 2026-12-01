import {useEffect} from 'react';
import {useLocation, useNavigate} from 'react-router';
import {maybe, Maybe} from '@ryandur/sand';
import {keepingThePlace} from './keeping-the-place';

export const useSearchReplaced = (replacement: Maybe<string>): void => {
  const {pathname, hash} = useLocation();
  const navigate = useNavigate();
  const search = replacement.orNull();
  useEffect(() => {
    maybe(search).map(replaced => navigate({pathname, search: replaced, hash}, {...keepingThePlace, replace: true}));
  }, [search, pathname, hash, navigate]);
};
