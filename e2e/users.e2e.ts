import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, Person, scrolling, usersPage} from './__test_support';

const ada: Person = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  born: '1815-12-10',
  street: '12 St James Square',
  city: 'London',
  state: 'NY',
  zip: '10001'
};

test('a person added on the users page still stands in the roster after leaving and coming back', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.add(ada);
  await expect(users.rowOf(ada)).toBeVisible();
  await users.leaveAndComeBack();

  await expect(users.rowOf(ada)).toBeVisible({timeout: arrivalPatience});
});

test('a refresh brings new people to the users page', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const before = await users.names.allTextContents();

  await page.reload();

  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  await expect(users.names).not.toHaveText(before);
});

test('a person in the roster drags to a new seat once the roster has arrived, and the move is said by name', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const {roster} = users;
  const [first, second, third, ...rest] = await roster.rowOrder();
  await roster.listenToTheMoveReport();

  await roster.dragRowPast(1, new RegExp(RegExp.escape(third)));

  await expect.poll(() => roster.rowOrder()).toEqual([second, third, first, ...rest]);
  await expect.poll(() => roster.whatTheMoveReportSaid()).toEqual([`${first} moved to 3 of ${rest.length + 3}`]);
});

const rosterOf = async (page: Page) => {
  const {roster, firstInTheRoster} = usersPage(page);
  await page.goto('users');
  await expect(firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  return roster;
};

test('the arrow keys on home city\'s resize handle in the roster draw it narrower, and age wider', {tag: ['@desktop', '@webkit']}, async ({page}) => {
  const roster = await rosterOf(page);
  await roster.focusHandle('home-city');
  const {width, neighborWidth} = await roster.drawnWidths('Home City', 'Age');

  await roster.narrowByKeys('home-city', 2);

  await expect.poll(() => roster.drawnWidth('Home City')).toBeLessThan(width);
  await expect.poll(() => roster.drawnWidth('Age')).toBeGreaterThan(neighborWidth);
});

test('dragging home city\'s resize handle in the roster draws it narrower, and age wider', {tag: ['@desktop', '@webkit']}, async ({page}) => {
  const roster = await rosterOf(page);
  const held = await roster.holdHandle('home-city');
  const {width, neighborWidth} = await roster.drawnWidths('Home City', 'Age');

  await held.carryTo(-40);
  await held.letGo();

  await expect.poll(() => roster.drawnWidth('Home City')).toBeLessThan(width);
  await expect.poll(() => roster.drawnWidth('Age')).toBeGreaterThan(neighborWidth);
});

test('following View in a row\'s actions closes the actions and shows that person in the form', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const viewed = await users.firstInTheRoster.textContent();

  await users.viewTheFirstRow();

  await expect(await users.theFirstRowsActions()).toBeHidden();
  await expect.poll(() => users.shownName()).toBe(viewed);
});

const readsTheFirstRowsActions = async (page: Page) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  await users.opensTheFirstRowsActions();
  await expect(await users.theFirstRowsActions()).toBeVisible();
  return users;
};

test('a reader with the phone held sideways follows Clone in the actions of the last row but one, all of it in the window', async ({page}) => {
  const users = usersPage(page);
  await page.setViewportSize({width: 640, height: 320});
  await page.goto('users/');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const cloned = await users.lastRowButOneName.textContent();
  await users.goesToTheFoot();
  await expect.poll(() => scrolling.leftBelow(page)).toBe(0);

  await users.opensTheLastRowButOnesActions();

  await expect(users.cloneInTheOpenActions).toBeInViewport({ratio: 0.99});
  await users.cloneInTheOpenActions.click();
  await expect.poll(() => users.shownName()).toBe(cloned);
});

test('a keyboard reader who follows View in a row\'s actions is back on that row\'s actions button', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  await users.opensTheFirstRowsActionsByKeyboard();

  await users.followsByKeyboard('View');

  await expect(await users.theFirstRowsActions()).toBeHidden();
  await expect(users.firstRowActions).toBeFocused();
});

test('a Command-click on View in a row\'s actions opens that person in a new tab and leaves the actions open', async ({page, context}) => {
  const users = await readsTheFirstRowsActions(page);
  const newTab = context.waitForEvent('page');

  await users.followsInANewTab('View');

  await expect(await newTab).toHaveURL(/users-mode=view/);
  await expect(await users.theFirstRowsActions()).toBeVisible();
});

const aFingerLandsOnTheStateChoice = async (page: Page, end: 'start' | 'end'): Promise<void> => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.homeState).toBeVisible();

  await users.tapTheHomeStateAt(end);

  await expect(users.homeState).toBeFocused();
};

test.describe('a reader on an iPhone', {tag: '@iPhone'}, () => {
  test('scrolling the roster sideways reaches its last column', async ({page}) => {
    const users = usersPage(page);
    await page.goto('users');
    await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

    await users.pointAtTheRoster();

    await users.scrollSideways();

    await expect(users.lastColumn).toBeInViewport({ratio: 0.5});
  });

  test('a finger at the start of the State choice\'s box lands on the State choice', ({page}) => aFingerLandsOnTheStateChoice(page, 'start'));

  test('a finger at the end of the State choice\'s box lands on the State choice', ({page}) => aFingerLandsOnTheStateChoice(page, 'end'));
});

// only Chromium's DevTools protocol reloads a page past a worker that stays active
test('a users page reloaded past its worker is taken back by it', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.reloadPastItsWorker();

  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
});
