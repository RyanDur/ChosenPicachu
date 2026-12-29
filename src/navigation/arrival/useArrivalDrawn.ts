import {useLayoutEffect} from 'react';
import {useLocation} from 'react-router';
import {useArrival} from './useArrival';

export const useArrivalDrawn = (): void => {
  const {drawn} = useArrival();
  const location = useLocation();
  useLayoutEffect(() => drawn(location), [drawn, location]);
};
