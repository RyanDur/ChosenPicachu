import {FC, PropsWithChildren} from 'react';
import {useStepHeadingId} from './useStepHeadingId';
import '../story-steps.css';

export const StepWords: FC<PropsWithChildren> = ({children}) =>
  <article className="step-words" aria-labelledby={useStepHeadingId()}>{children}</article>;
