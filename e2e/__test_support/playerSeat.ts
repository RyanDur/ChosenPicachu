import type {Locator, Page} from '@playwright/test';
import {standInLichess} from './stand-in-lichess';

type Choice = {readonly keep: boolean};

const opener = (page: Page): Locator => page.getByRole('button', {name: 'Sign in'});

const account = (page: Page, player = 'Ryan_D'): Locator => page.getByRole('button', {name: `Account, ${player}`});

const signOutButton = (page: Page): Locator => page.getByRole('button', {name: 'Sign out', exact: true});

const goesOn = (page: Page): Promise<void> => page.getByRole('button', {name: 'Continue with Lichess'}).click();

const goesToLichess = async (page: Page, {keep}: Choice = {keep: false}): Promise<void> => {
  await opener(page).click();
  if (keep) await page.getByRole('checkbox', {name: 'Keep me signed in on this computer'}).check();
  await goesOn(page);
};

const landsOn = async (page: Page, fragment: string): Promise<void> => {
  if (fragment) await page.locator(`${fragment}:focus`).waitFor();
};

const signsIn = async (page: Page, choice?: Choice): Promise<void> => {
  const {hash: leftFrom} = new URL(page.url());
  await goesToLichess(page, choice);
  await standInLichess.saysYes(page);
  await account(page).waitFor();
  await landsOn(page, leftFrom);
};

const signsOut = async (page: Page): Promise<void> => {
  await account(page).click();
  await signOutButton(page).click();
};

export const playerSeat = {
  opener,
  openerInTheHeader: (page: Page): Locator => page.getByRole('banner').getByRole('button', {name: 'Sign in'}),
  account,
  signOutButton,
  dialog: (page: Page): Locator => page.getByRole('dialog', {name: 'Sign in'}),
  goesOn,
  goesToLichess,
  signsIn,
  signsOut,
  signsOutThenGoesToLichess: async (page: Page): Promise<void> => {
    await account(page).click();
    await page.getByRole('button', {name: 'Sign out, then go to Lichess'}).click();
  }
};
