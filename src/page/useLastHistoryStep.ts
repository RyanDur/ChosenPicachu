import {useContext} from 'react';
import {NavigationType} from 'react-router';
import {LastHistoryStepContext} from './lastHistoryStepContext';

export const useLastHistoryStep = (): NavigationType => useContext(LastHistoryStepContext);
