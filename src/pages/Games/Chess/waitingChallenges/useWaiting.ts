import {useContext} from 'react';
import {WaitingContext} from './waitingContext';

export const useWaiting = () => useContext(WaitingContext);
