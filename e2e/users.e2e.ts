import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {ada, arrivalPatience, scrolling, usersPage} from './__test_support';

test('a reader who opens the users page by its address adds a person once its script runs', {tag: '@serverRendered'}, async ({page}) => {
  const users = usersPage(page);
  await page.goto('users/');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.add(ada);

  await expect(users.rowOf(ada)).toBeVisible();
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

test('dragging home city\'s resize handle in the roster draws it narrower, and age wider', {tag: ['@desktop', '@webkit']}, async ({page}) => {
  const {roster, firstInTheRoster} = usersPage(page);
  await page.goto('users');
  await expect(firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const held = await roster.holdHandle('home-city');
  const {width, neighborWidth} = await roster.drawnWidths('Home City', 'Age');

  await held.carryTo(-40);
  await held.letGo();

  await expect.poll(() => roster.drawnWidth('Home City')).toBeLessThan(width);
  await expect.poll(() => roster.drawnWidth('Age')).toBeGreaterThan(neighborWidth);
});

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

  await users.followsViewByKeyboard();

  await expect(await users.theFirstRowsActions()).toBeHidden();
  await expect(users.firstRowActions).toBeFocused();
});

test('a Command-click on View in a row\'s actions opens that person in a new tab and leaves the actions open', async ({page, context}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  await users.opensTheFirstRowsActions();
  await expect(await users.theFirstRowsActions()).toBeVisible();
  const newTab = context.waitForEvent('page');

  await users.followsViewInANewTab();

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
