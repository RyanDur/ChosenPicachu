import {Children, FC, isValidElement, PropsWithChildren, ReactNode} from 'react';
import {DialStep} from './DialStep';
import {Step} from './Step';
import {StepCount} from './StepCount';

const stepsIn = (children: ReactNode): number =>
  Children.toArray(children).reduce<number>((count, child) => {
    if (isValidElement<PropsWithChildren>(child)) {
      return child.type === Step || child.type === DialStep ? count + 1 : count + stepsIn(child.props.children);
    }
    return count;
  }, 0);

export const CountedSteps: FC<PropsWithChildren> = ({children}) =>
  <StepCount value={stepsIn(children)}>{children}</StepCount>;
