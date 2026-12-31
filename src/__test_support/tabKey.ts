import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const pressesBeforeGivingUp = 100;

const isBehind = (goal: HTMLElement): boolean =>
  ((goal.ownerDocument.activeElement?.compareDocumentPosition(goal) ?? 0) & Node.DOCUMENT_POSITION_PRECEDING) !== 0;

const until = async (
  hasArrived: () => boolean, goal: HTMLElement, pressesLeft = pressesBeforeGivingUp
): Promise<void> => {
  if (hasArrived()) return;
  if (pressesLeft === 0) throw new Error(`Tab never reached ${computeAccessibleName(goal)}`);
  await userEvent.tab({shift: isBehind(goal)});
  return until(hasArrived, goal, pressesLeft - 1);
};

export const tabKey = {
  to: (stop: HTMLElement): Promise<void> => until(() => stop.ownerDocument.activeElement === stop, stop),
  into: (group: HTMLElement): Promise<void> => until(() => group.contains(group.ownerDocument.activeElement), group),
  toNextStop: (): Promise<void> => userEvent.tab()
};
