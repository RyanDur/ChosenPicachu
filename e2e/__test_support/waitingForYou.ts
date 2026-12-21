import type {Locator, Page} from '@playwright/test';

const region = (page: Page): Locator => page.getByRole('region', {name: 'Waiting for you'});

const withAReason = (page: Page): Locator => region(page).getByRole('button', {name: 'Decline with a reason'});

const reason = (page: Page, said: string): Locator => region(page).getByRole('button', {name: said});

export const waitingForYou = {
  region,
  challengeFrom: (page: Page, who: string): Locator =>
    region(page).getByRole('heading', {name: `${who} challenges you`}),
  proposed: (page: Page): Locator =>
    region(page).getByRole('list', {name: 'The game they propose'}).getByRole('listitem'),
  accept: (page: Page): Locator => region(page).getByRole('button', {name: 'Accept'}),
  withAReason,
  reason,
  declinesByKeyboard: async (page: Page, said: string): Promise<void> => {
    await withAReason(page).press('Enter');
    await reason(page, said).press('Enter');
  }
};
