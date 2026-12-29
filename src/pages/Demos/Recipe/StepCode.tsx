import {FC, PropsWithChildren, useContext} from 'react';
import {StepHeadingId} from './stepHeadingId';
import '../Recipe.css';

export const StepCode: FC<PropsWithChildren> = ({children}) =>
  <figure className="step-code" aria-labelledby={useContext(StepHeadingId)}>{children}</figure>;
