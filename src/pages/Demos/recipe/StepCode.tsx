import {FC, PropsWithChildren, useContext} from 'react';
import {StepHeadingIdContext} from './stepHeadingIdContext';
import '../story-steps.css';

export const StepCode: FC<PropsWithChildren> = ({children}) =>
  <figure className="step-code" aria-labelledby={useContext(StepHeadingIdContext)}>{children}</figure>;
