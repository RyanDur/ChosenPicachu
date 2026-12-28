import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const pressesBeforeGivingUp = 100;

const until = async (
  hasArrived: () => boolean, goal: HTMLElement, pressesLeft = pressesBeforeGivingUp
): Promise<void> => {
  if (hasArrived()) return;
  if (pressesLeft === 0) throw new Error(`Tab never reached ${computeAccessibleName(goal)}`);
  await userEvent.tab();
  return until(hasArrived, goal, pressesLeft - 1);
};

export const tabbing = {
  to: (stop: HTMLElement): Promise<void> => until(() => stop.ownerDocument.activeElement === stop, stop),
  into: (group: HTMLElement): Promise<void> => until(() => group.contains(group.ownerDocument.activeElement), group),
  toTheNextStop: (): Promise<void> => userEvent.tab()
};
