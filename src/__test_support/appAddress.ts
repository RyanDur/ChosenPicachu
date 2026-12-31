import {screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const path = (): HTMLElement => screen.getByRole('status', {name: 'url path'});
const search = (): HTMLElement => screen.getByRole('status', {name: 'url search'});

const shown = (): string => `${path().textContent}${search().textContent}`;

// a browser's own Back takes no focus from the field, and a button on the page would
const backWhileTyping = async (): Promise<void> => {
  const button = screen.getByRole('button', {name: 'browser back'});
  button.addEventListener('mousedown', press => press.preventDefault(), {once: true});
  await userEvent.click(button);
};

export const appAddress = {
  back: async (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'browser back'})),
  backWhileTyping,
  forward: async (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'browser forward'})),
  shown,
  firstRead: (): string => screen.getByRole('status', {name: 'first read'}).textContent,
  path,
  search,
  fragment: (): string => screen.getByRole('status', {name: 'url fragment'}).textContent,
  drawn: async (): Promise<string> => {
    await screen.findByRole('status', {name: 'url path'});
    return shown();
  },
  movedOnFrom: (from: string): Promise<string> => waitFor(() => {
    const now = shown();
    if (now === from) throw new Error(`the app is still at ${from}`);
    return now;
  })
};
