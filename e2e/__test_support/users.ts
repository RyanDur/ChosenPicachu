import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {dragSortTable} from './drag-sort';

export type Person = {
  readonly firstName: string;
  readonly lastName: string;
  readonly born: string;
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly zip: string;
};

type RowChoice = 'View' | 'Edit' | 'Clone';

export const usersPage = (page: Page) => {
  const form = page.getByRole('form', {name: 'User Information'});
  const home = form.getByRole('group', {name: /^home address$/i});
  const site = page.getByRole('navigation', {name: 'site'});
  const names = page.getByRole('table').getByRole('rowheader');
  const candidates = page.getByRole('region', {name: 'User Candidates'});
  const columns = candidates.getByRole('columnheader');
  const firstRowActions = page.getByRole('button', {name: /^Actions for /}).first();
  const lastRowButOneName = names.nth(-2);
  const lastRowButOneActions = page.getByRole('button', {name: /^Actions for /}).nth(-2);
  const theFirstRowsActions = async (): Promise<Locator> =>
    page.getByLabel(`${await firstRowActions.getAttribute('aria-label')}, chosen`);
  const inTheFirstRowsActions = async (choice: RowChoice): Promise<Locator> =>
    (await theFirstRowsActions()).getByRole('link', {name: choice});
  const opensTheFirstRowsActions = (): Promise<void> => firstRowActions.click();
  const follows = async (choice: RowChoice): Promise<void> => (await inTheFirstRowsActions(choice)).click();
  const homeState = home.getByLabel(/^State/);
  const addButton = form.getByRole('button', {name: 'Add'});
  const fillOut = async ({firstName, lastName, born, street, city, state, zip}: Person): Promise<void> => {
    await form.getByLabel('First Name').fill(firstName);
    await form.getByLabel('Last Name').fill(lastName);
    await form.getByLabel('Date Of Birth').fill(born);
    await home.getByLabel('Street', {exact: true}).fill(street);
    await home.getByLabel('City').fill(city);
    await home.getByLabel('State').selectOption(state);
    await home.getByLabel('Postal / Zip code').fill(zip);
    await form.getByRole('checkbox', {name: 'Same as Home'}).check();
  };
  return {
    homePostalLabel: home.getByText('Postal / Zip code'),
    sameAsHome: form.getByRole('checkbox', {name: 'Same as Home'}),
    people: page.getByRole('table'),
    names,
    firstInTheRoster: names.first(),
    rowsNamed: (lastName: string): Locator => names.filter({hasText: lastName}),
    roster: dragSortTable(page, candidates),
    alert: page.getByRole('alert'),
    firstRowActions,
    theFirstRowsActions,
    opensTheFirstRowsActions,
    lastRowButOneName,
    goesToTheFoot: (): Promise<void> => page.keyboard.press('End'),
    opensTheLastRowButOnesActions: (): Promise<void> => lastRowButOneActions.click(),
    cloneInTheOpenActions: page.getByRole('link', {name: 'Clone'}).filter({visible: true}),
    opensTheFirstRowsActionsByKeyboard: (): Promise<void> => firstRowActions.press('Enter'),
    follows,
    followsByKeyboard: async (choice: RowChoice): Promise<void> => (await inTheFirstRowsActions(choice)).press('Enter'),
    followsInANewTab: async (choice: RowChoice): Promise<void> =>
      (await inTheFirstRowsActions(choice)).click({modifiers: ['ControlOrMeta']}),
    viewTheFirstRow: async (): Promise<void> => {
      await opensTheFirstRowsActions();
      await follows('View');
    },
    editTheShownPerson: async (): Promise<void> => form.getByRole('link', {name: 'Edit'}).click(),
    shownName: async (): Promise<string> =>
      `${await form.getByLabel('First Name').inputValue()} ${await form.getByLabel('Last Name').inputValue()}`,
    homeState,
    tapTheHomeStateAt: async (end: 'start' | 'end'): Promise<void> => {
      await homeState.scrollIntoViewIfNeeded();
      const box = await boxOf(homeState, 'the home address has no State choice');
      await page.touchscreen.tap(end === 'start' ? box.x + 4 : box.x + box.width - 4, box.y + box.height / 2);
    },
    lastColumn: columns.last(),
    pointAtTheRoster: async (): Promise<void> => columns.first().hover(),
    scrollSideways: async (): Promise<void> => page.mouse.wheel(3000, 0),
    rowOf: ({firstName, lastName}: Person) => page.getByRole('rowheader', {name: `${firstName} ${lastName}`}),
    firstName: form.getByLabel('First Name'),
    addButton,
    add: async (person: Person): Promise<void> => {
      await fillOut(person);
      await addButton.click();
    },
    addByKey: async (person: Person): Promise<void> => {
      await fillOut(person);
      await addButton.press('Enter');
    },
    leaveAndComeBack: async (): Promise<void> => {
      await site.getByRole('link', {name: 'Home'}).click();
      await page.waitForURL(/\/ChosenPicachu\/$/);
      await site.getByRole('link', {name: 'Users'}).click();
    },
    reloadPastItsWorker: async (): Promise<void> => {
      const devtools = await page.context().newCDPSession(page);
      await Promise.all([page.waitForEvent('load'), devtools.send('Page.reload', {ignoreCache: true})]);
    }
  };
};
