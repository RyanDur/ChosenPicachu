import {Children, FC, isValidElement, PropsWithChildren, ReactNode} from 'react';
import {Steps} from './Steps';
import {StepsCounted} from './StepsCounted';

const stepsIn = (children: ReactNode): number =>
  Children.toArray(children).reduce<number>((count, child) => {
    if (isValidElement<PropsWithChildren>(child)) {
      return child.type === Steps
        ? count + Children.toArray(child.props.children).filter(isValidElement).length
        : count + stepsIn(child.props.children);
    }
    return count;
  }, 0);

export const CountedSteps: FC<PropsWithChildren> = ({children}) =>
  <StepsCounted value={stepsIn(children)}>{children}</StepsCounted>;
