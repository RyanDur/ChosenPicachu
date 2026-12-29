import {Children, FC, isValidElement, PropsWithChildren, ReactNode} from 'react';
import {Step} from '../Step';
import {StepCountContext} from './stepCountContext';

const stepsIn = (children: ReactNode): number =>
  Children.toArray(children).reduce<number>((count, child) => {
    if (isValidElement<PropsWithChildren>(child)) {
      return child.type === Step ? count + 1 : count + stepsIn(child.props.children);
    }
    return count;
  }, 0);

export const StepCountProvider: FC<PropsWithChildren> = ({children}) =>
  <StepCountContext value={stepsIn(children)}>{children}</StepCountContext>;
