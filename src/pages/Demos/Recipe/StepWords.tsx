import {FC, PropsWithChildren, useContext} from 'react';
import {StepHeadingId} from './stepHeadingId';
import '../Recipe.css';

export const StepWords: FC<PropsWithChildren> = ({children}) =>
  <article className="step-words" aria-labelledby={useContext(StepHeadingId)}>{children}</article>;
