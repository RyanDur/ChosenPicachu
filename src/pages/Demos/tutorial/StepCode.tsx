import {FC, PropsWithChildren} from 'react';
import {useStepHeadingId} from './useStepHeadingId';
import '../StorySteps.css';

export const StepCode: FC<PropsWithChildren> = ({children}) =>
  <figure className="step-code" aria-labelledby={useStepHeadingId()}>{children}</figure>;
