import userEvent from '@testing-library/user-event';

export type MouseButton = {
  readonly press: () => Promise<void>;
  readonly letGo: () => Promise<void>;
};

export const mouseButton = {
  on: (target: HTMLElement): MouseButton => {
    const user = userEvent.setup();
    return {
      press: async (): Promise<void> => user.pointer({keys: '[MouseLeft>]', target}),
      letGo: async (): Promise<void> => user.pointer({keys: '[/MouseLeft]', target})
    };
  }
};
