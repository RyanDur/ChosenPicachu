import {useContext, useLayoutEffect} from 'react';
import {useLocation} from 'react-router';
import {ArrivalContext} from './arrivalContext';

export const useArrivalDrawn = (): void => {
  const {drawn} = useContext(ArrivalContext);
  const location = useLocation();
  useLayoutEffect(() => drawn(location), [drawn, location]);
};
