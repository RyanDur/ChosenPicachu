import userEvent from '@testing-library/user-event';

export const popoverInvokers = {
  presses: (invoker: HTMLButtonElement): Promise<void> => userEvent.click(invoker)
};
