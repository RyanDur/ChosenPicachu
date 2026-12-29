import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const dialog = (): HTMLElement => screen.getByRole('dialog', {name: 'Feedback'});
const note = (): HTMLElement => screen.getByRole('textbox', {name: 'What did you find?'});
const wayToReach = (): HTMLElement => screen.getByRole('textbox', {name: 'A way to reach you, if you like'});
const status = (): HTMLElement => within(dialog()).getByRole('status');

const sendControl = (): HTMLElement => within(dialog()).getByRole('button', {name: 'Send'});
const cancelControl = (): HTMLElement => within(dialog()).getByRole('button', {name: 'Cancel'});

const entersOn = async (control: HTMLElement, tabsFromTheNote: number): Promise<void> => {
  await userEvent.click(note());
  await userEvent.keyboard('{Tab}'.repeat(tabsFromTheNote));
  if (document.activeElement !== control) throw new Error(`Tab has not reached ${control.textContent}`);
  await userEvent.keyboard('{Enter}');
};

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Feedback'});

export const feedback = {
  opener,
  offeredIfAny: (): HTMLElement | null => screen.queryByRole('button', {name: 'Feedback'}),
  open: async (): Promise<void> => userEvent.click(await opener()),
  dialog,
  dialogIfAny: (): HTMLElement | null => screen.queryByRole('dialog', {name: 'Feedback'}),
  says: (words: string): Promise<HTMLElement> => within(dialog()).findByText(words),
  pageThread: (): Promise<HTMLElement> =>
    within(dialog()).findByRole('link', {name: 'this page’s thread on GitHub'}),
  note,
  write: async (words: string): Promise<void> => userEvent.type(note(), words),
  rewrite: async (words: string): Promise<void> => {
    await userEvent.clear(note());
    await userEvent.type(note(), words);
  },
  startNewLine: async (): Promise<void> => userEvent.type(note(), '{Shift>}{Enter}{/Shift}'),
  wayToReach,
  leaveAWayToReach: async (address: string): Promise<void> => userEvent.type(wayToReach(), address),
  changeTheWayToReach: async (address: string): Promise<void> => {
    await userEvent.clear(wayToReach());
    await userEvent.type(wayToReach(), address);
  },
  send: async (): Promise<void> => userEvent.type(note(), '{Enter}'),
  sendFromTheWayToReach: async (): Promise<void> => userEvent.type(wayToReach(), '{Enter}'),
  sendFromSend: (): Promise<void> => entersOn(sendControl(), 3),
  cancelByEnter: (): Promise<void> => entersOn(cancelControl(), 2),
  sendControl,
  cancelControl,
  cancel: async (): Promise<void> => userEvent.click(cancelControl()),
  writeSendCancelAndReopen: async (words: string): Promise<void> => {
    await feedback.write(words);
    await feedback.send();
    await feedback.cancel();
    await feedback.open();
  },
  close: async (): Promise<void> => userEvent.click(within(dialog()).getByRole('button', {name: 'Close'})),
  closeControl: (): Promise<HTMLElement> => within(dialog()).findByRole('button', {name: 'Close'}),
  status,
  answeredWhileClosed: (): Promise<void> => waitFor(() => {
    if (screen.getByRole('button', {name: 'Send', hidden: true}).hasAttribute('disabled')) throw new Error('GitHub has not answered');
  }),
  noteOnGitHubBesideFeedback: (): Promise<HTMLElement> => screen.findByRole('link', {name: 'Read it on GitHub'}),
  noteOnGitHubIfAny: (): HTMLElement | null => screen.queryByRole('link', {name: 'Read it on GitHub'}),
  noteOnGitHubFromTheDialog: (): Promise<HTMLElement> =>
    within(status()).findByRole('link', {name: 'Read it on GitHub'})
};
