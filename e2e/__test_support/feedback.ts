import type {Locator, Page} from '@playwright/test';

export const feedbackOn = (page: Page) => {
  const dialog = page.getByRole('dialog', {name: 'Feedback'});
  const open = page.getByRole('button', {name: 'Feedback', exact: true});
  const status = dialog.getByRole('status');
  const sent = page.getByRole('paragraph').filter({has: open}).getByRole('status');
  const onGitHub = (told: Locator): Locator => told.getByRole('link', {name: 'Read it on GitHub'});
  const scrollsToTheFoot = async (): Promise<void> => {
    await dialog.hover();
    await page.mouse.wheel(0, 2000);
  };
  return {
    scrollsToTheFoot,
    open,
    dialog,
    words: dialog.getByRole('textbox', {name: 'What did you find?'}),
    reach: dialog.getByRole('textbox', {name: 'A way to reach you, if you like'}),
    send: dialog.getByRole('button', {name: 'Send'}),
    cancel: dialog.getByRole('button', {name: 'Cancel'}),
    close: dialog.getByRole('button', {name: 'Close'}),
    status,
    noteOnGitHub: onGitHub(status),
    thread: dialog.getByRole('link', {name: 'this page’s thread on GitHub'}),
    keptOnGitHub: onGitHub(sent),
    notesOnGitHub: page.getByRole('link', {name: 'Read it on GitHub', includeHidden: true})
  };
};
