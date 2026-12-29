import {FC, PropsWithChildren, useContext} from 'react';
import {StepHeadingId} from './stepHeadingId';
import '../story-steps.css';

export const StepCode: FC<PropsWithChildren> = ({children}) =>
  <figure className="step-code" aria-labelledby={useContext(StepHeadingId)}>{children}</figure>;
