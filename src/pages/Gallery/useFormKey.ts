import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {nothing} from '@ryandur/sand';
import {Form, keptForm} from './keptForm';
import {useMoves} from './useMoves';

export const useFormKey = (form: Form): string => {
  const {state} = useLocation();
  const moves = useMoves();
  const sentFromTheForm = useNavigationType() === NavigationType.Pop ? nothing() : keptForm.keptIn(state, form);
  return sentFromTheForm.orElse(String(moves));
};
