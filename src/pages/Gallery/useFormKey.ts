import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {nothing} from '@ryandur/sand';
import {Form, keptForm} from './keptForm';
import {useFormRedraws} from './FormRedraws';

export const useFormKey = (form: Form): string => {
  const {state} = useLocation();
  const redraws = useFormRedraws();
  const sentFromTheForm = useNavigationType() === NavigationType.Pop ? nothing() : keptForm.in(state, form);
  return sentFromTheForm.orElse(redraws);
};
