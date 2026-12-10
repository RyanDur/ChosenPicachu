import {Children, FC, isValidElement, PropsWithChildren, ReactNode} from 'react';
import {Steps} from './Steps';
import {StepsInTheFold} from './StepsInTheFold';

const stepsIn = (children: ReactNode): number =>
  Children.toArray(children).reduce<number>((count, child) => {
    if (isValidElement<PropsWithChildren>(child)) {
      return child.type === Steps
        ? count + Children.toArray(child.props.children).filter(isValidElement).length
        : count + stepsIn(child.props.children);
    }
    return count;
  }, 0);

type Folded = PropsWithChildren<{titleId: string; open?: boolean}>;

export const FoldedSteps: FC<Folded> = ({titleId, open, children}) =>
  <li tabIndex={-1}>
    <details className="arc" open={open} aria-labelledby={titleId}>
      <StepsInTheFold value={stepsIn(children)}>{children}</StepsInTheFold>
    </details>
  </li>;
