import {FC, PropsWithChildren} from 'react';
import {useStepHeadingId} from './useStepHeadingId';
import '../story-steps.css';

type Props = PropsWithChildren<{
  title: string;
}>;

export const StepHeading: FC<Props> = ({title, children}) =>
  <header className="step-heading">
    <h4 className="sub-title" id={useStepHeadingId()}>{title}</h4>
    {children}
  </header>;
