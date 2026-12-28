import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const pressesBeforeGivingUp = 100;

const to = async (stop: HTMLElement): Promise<void> => {
  for (let press = 0; press < pressesBeforeGivingUp; press += 1) {
    if (stop.ownerDocument.activeElement === stop) return;
    await userEvent.tab();
  }
  throw new Error(`Tab never reached ${computeAccessibleName(stop)}`);
};

export const tabbing = {to};
