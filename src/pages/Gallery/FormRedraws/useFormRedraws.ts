import {useContext} from 'react';
import {TheFormRedraws} from './theFormRedraws';

export const useFormRedraws = (): string => useContext(TheFormRedraws);
