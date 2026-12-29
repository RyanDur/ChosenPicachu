import {useContext} from 'react';
import {StepCountContext} from './stepCountContext';

export const useStepCount = (): number => useContext(StepCountContext);
