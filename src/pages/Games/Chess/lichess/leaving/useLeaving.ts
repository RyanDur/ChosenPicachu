import {useContext} from 'react';
import {LeavingContext} from './leavingContext';

export const useLeaving = () => useContext(LeavingContext);
