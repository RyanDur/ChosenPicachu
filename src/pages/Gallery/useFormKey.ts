import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {nothing} from '@ryandur/sand';
import {Form, keptForm} from './keptForm';
import {useMoves} from './useMoves';
import {useBackAndForward} from './BackAndForward';

export const useFormKey = (form: Form): string => {
  const {state} = useLocation();
  const moves = useMoves();
  const backOrForward = useBackAndForward();
  const sentFromTheForm = useNavigationType() === NavigationType.Pop ? nothing() : keptForm.in(state, form);
  return sentFromTheForm.orElse(`${moves} moves, ${backOrForward} back or forward`);
};
