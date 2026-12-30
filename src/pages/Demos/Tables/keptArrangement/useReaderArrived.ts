import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {not} from '@ryandur/sand';
import {landedEntry} from './landedEntry';

export const useReaderArrived = (): boolean => {
  const {state} = useLocation();
  return useNavigationType() === NavigationType.Pop || not(landedEntry.stampedOn(state));
};
