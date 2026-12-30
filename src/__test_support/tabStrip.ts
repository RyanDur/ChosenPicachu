import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type TabStrip = {
  current: () => string[];
  open: (name: string) => Promise<void>;
};

export const tabStrip = (label: string): TabStrip => {
  const strip = (): HTMLElement => screen.getByRole('navigation', {name: label});
  return {
    current: () => within(strip()).queryAllByRole('link', {current: 'page'}).map(tab => tab.textContent),
    open: name => userEvent.click(within(strip()).getByRole('link', {name}))
  };
};
