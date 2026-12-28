import userEvent from '@testing-library/user-event';

export type Hand = {
  readonly press: () => Promise<void>;
  readonly letGo: () => Promise<void>;
};

export const hand = {
  on: (target: HTMLElement): Hand => {
    const user = userEvent.setup();
    return {
      press: async (): Promise<void> => user.pointer({keys: '[MouseLeft>]', target}),
      letGo: async (): Promise<void> => user.pointer({keys: '[/MouseLeft]', target})
    };
  }
};
