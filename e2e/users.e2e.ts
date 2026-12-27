import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, assertionPatience, Person, scrolling, usersPage} from './__test_support';
import {usersServer} from '../src/pages/Users/usersServer';

const ada: Person = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  born: '1815-12-10',
  street: '12 St James Square',
  city: 'London',
  state: 'NY',
  zip: '10001'
};

test('a new person cannot be added without a first name', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.add({...ada, firstName: ''});

  await expect(users.firstName).toBeFocused();
  await expect(users.rowsNamed(ada.lastName)).toHaveCount(0);
});

test('a person added on the users page still stands in the roster after leaving and coming back', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.add(ada);
  await expect(users.rowOf(ada)).toBeVisible();
  await users.leaveAndComeBack();

  await expect(users.rowOf(ada)).toBeVisible({timeout: arrivalPatience});
});

test('focus stays on Add after a confirmed add', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.addByKey(ada);

  await expect(users.rowOf(ada)).toBeVisible();
  await expect(users.firstName).toHaveValue('');
  await expect(users.addButton).toBeFocused();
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

test('an arrow on age\'s resize handle in the roster widens age', {tag: '@desktop'}, async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const {roster} = users;
  await roster.focusHandle('age');
  const before = await roster.announcedShare('age');

  await page.keyboard.press('ArrowRight');

  await expect.poll(() => roster.announcedShare('age')).toBeGreaterThan(before);
});

const rosterOf = async (page: Page) => {
  const {roster, firstInTheRoster} = usersPage(page);
  await page.goto('users');
  await expect(firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  return roster;
};

test('the arrow keys on home city\'s resize handle in the roster draw it narrower, and age wider', {tag: '@desktop'}, async ({page}) => {
  const roster = await rosterOf(page);
  await roster.focusHandle('home-city');
  const {width, neighborWidth} = await roster.drawnWidths('Home City', 'Age');

  await roster.narrowByKeys('home-city', 2);

  await expect.poll(() => roster.drawnWidth('Home City')).toBeLessThan(width);
  await expect.poll(() => roster.drawnWidth('Age')).toBeGreaterThan(neighborWidth);
});

test('dragging home city\'s resize handle in the roster draws it narrower, and age wider', {tag: '@desktop'}, async ({page}) => {
  const roster = await rosterOf(page);
  const held = await roster.holdHandle('home-city');
  const {width, neighborWidth} = await roster.drawnWidths('Home City', 'Age');

  await held.carryTo(-40);
  await held.letGo();

  await expect.poll(() => roster.drawnWidth('Home City')).toBeLessThan(width);
  await expect.poll(() => roster.drawnWidth('Age')).toBeGreaterThan(neighborWidth);
});

test('following View in a row\'s actions closes the actions and shows that person in the form', async ({page}) => {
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

test('following Edit in a row\'s actions closes the actions', async ({page}) => {
  const users = await readsTheFirstRowsActions(page);

  await users.follows('Edit');

  await expect(page).toHaveURL(/users-mode=edit/);
  await expect(await users.theFirstRowsActions()).toBeHidden();
});

test('following Clone in a row\'s actions closes the actions and opens the form to add a copy of that person', async ({page}) => {
  const users = await readsTheFirstRowsActions(page);
  const cloned = await users.firstInTheRoster.textContent();

  await users.follows('Clone');

  await expect(await users.theFirstRowsActions()).toBeHidden();
  await expect.poll(() => users.shownName()).toBe(cloned);
  await expect(users.addButton).toBeVisible();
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

test('editing a person and going Back shows that person as stored', async ({page}) => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const stored = await users.firstInTheRoster.textContent();
  await users.viewTheFirstRow();
  await users.editTheShownPerson();
  await users.firstName.fill('Unsaved');

  await page.goBack();

  await expect.poll(() => users.shownName()).toBe(stored);
});

const aFingerLandsOnTheStateChoice = async (page: Page, end: 'start' | 'end'): Promise<void> => {
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.homeState).toBeVisible();

  await users.tapTheHomeStateAt(end);

  await expect(users.homeState).toBeFocused();
};

test.describe('a reader on an iPhone or an iPad in split view', {tag: ['@iPhone', '@iPadSplitView']}, () => {
  test('scrolling the roster sideways reaches its last column', async ({page}) => {
    const users = usersPage(page);
    await page.goto('users');
    await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

    await users.pointAtTheRoster();

    // Firefox scrolls no further than about one page for a single wheel event
    await expect(async () => {
      await users.scrollSideways();

      await expect(users.lastColumn).toBeInViewport({ratio: 0.5, timeout: 500});
    }).toPass({timeout: assertionPatience});
  });

  test('a finger at the start of the State choice\'s box lands on the State choice', ({page}) => aFingerLandsOnTheStateChoice(page, 'start'));

  test('a finger at the end of the State choice\'s box lands on the State choice', ({page}) => aFingerLandsOnTheStateChoice(page, 'end'));
});

test.describe('when the browser allows no service workers', () => {
  test.use({serviceWorkers: 'block'});

  test('the users page still says the users server could not be reached', async ({page}) => {
    await page.goto('users');

    await expect(usersPage(page).alert).toContainText('the users server could not be reached', {timeout: arrivalPatience});
  });
});

test('a users page reloaded past its worker is taken back by it', async ({page, browserName}) => {
  test.skip(browserName !== 'chromium', 'only Chromium offers a reload that leaves the page uncontrolled while its worker stays active, so Firefox and WebKit hold no pin for the reclaim');
  const users = usersPage(page);
  await page.goto('users');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});

  await users.reloadPastItsWorker();

  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
});

test('the users page gives up on a worker script that never answers and says the users server could not be reached', async ({page, browserName}) => {
  test.skip(browserName !== 'webkit', 'only WebKit lets a route hold a worker script unanswered, so Chromium and Firefox hold no pin for the deadline on registration');
  await page.route(`**/${usersServer.script}`, () => new Promise(() => undefined));

  await page.goto('users', {waitUntil: 'commit'});

  await expect(usersPage(page).alert).toContainText('the users server could not be reached', {timeout: arrivalPatience});
});
