import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const stopsBeforeGivingUp = 100;

export const tabTo = async (target: HTMLElement): Promise<void> => {
  for (let stop = 0; stop < stopsBeforeGivingUp; stop += 1) {
    if (target.ownerDocument.activeElement === target) return;
    await userEvent.tab();
  }
  throw new Error(`Tab never reached ${computeAccessibleName(target)}`);
};
