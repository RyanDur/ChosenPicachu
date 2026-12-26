import {useContext} from 'react';
import {TheBackAndForward} from './theBackAndForward';

export const useBackAndForward = (): number => useContext(TheBackAndForward);
