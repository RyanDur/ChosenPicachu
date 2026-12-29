import {useContext} from 'react';
import {StepHeadingIdContext} from './stepHeadingIdContext';

export const useStepHeadingId = (): string | undefined => useContext(StepHeadingIdContext);
