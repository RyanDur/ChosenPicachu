import {FC, PropsWithChildren, useContext} from 'react';
import {StepHeadingIdContext} from './stepHeadingIdContext';
import '../story-steps.css';

export const StepWords: FC<PropsWithChildren> = ({children}) =>
  <article className="step-words" aria-labelledby={useContext(StepHeadingIdContext)}>{children}</article>;
