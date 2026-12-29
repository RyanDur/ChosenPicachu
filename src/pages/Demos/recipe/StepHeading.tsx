import {FC, PropsWithChildren, useContext} from 'react';
import {StepHeadingId} from './stepHeadingId';
import '../story-steps.css';

type Props = PropsWithChildren<{
  title: string;
}>;

export const StepHeading: FC<Props> = ({title, children}) =>
  <header className="step-heading">
    <h4 className="sub-title" id={useContext(StepHeadingId)}>{title}</h4>
    {children}
  </header>;
