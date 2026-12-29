import {useContext} from 'react';
import {TheLine} from './theLine';

export const useTheLine = (): TheLine => useContext(TheLine);
