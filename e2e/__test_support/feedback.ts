import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {wheel} from './wheel';

const footOf = async (locator: Locator): Promise<number> => {
  const {y, height} = await boxOf(locator);
  return y + height;
};

export const feedbackOn = (page: Page) => {
  const dialog = page.getByRole('dialog', {name: 'Feedback'});
  const open = page.getByRole('button', {name: 'Feedback', exact: true});
  const status = dialog.getByRole('status');
  const sent = page.getByRole('paragraph').filter({has: open}).getByRole('status');
  const onGitHub = (told: Locator): Locator => told.getByRole('link', {name: 'Read it on GitHub'});
  const send = dialog.getByRole('button', {name: 'Send'});
  const sendOrCancel = dialog.getByRole('group', {name: 'Send or cancel'});
  const scrollsToTheFoot = (): Promise<void> => wheel.away(page, {
    points: () => dialog.hover(),
    stillToScroll: async () => await footOf(sendOrCancel) - await footOf(dialog)
  });
  return {
    scrollsToTheFoot,
    open,
    dialog,
    words: dialog.getByRole('textbox', {name: 'What did you find?'}),
    reach: dialog.getByRole('textbox', {name: 'A way to reach you, if you like'}),
    send,
    drawnWidthOfSend: async (): Promise<number> => (await boxOf(send)).width,
    cancel: dialog.getByRole('button', {name: 'Cancel'}),
    close: dialog.getByRole('button', {name: 'Close'}),
    status,
    noteOnGitHub: onGitHub(status),
    thread: dialog.getByRole('link', {name: 'this page’s thread on GitHub'}),
    keptOnGitHub: onGitHub(sent),
    notesOnGitHub: page.getByRole('link', {name: 'Read it on GitHub', includeHidden: true})
  };
};
