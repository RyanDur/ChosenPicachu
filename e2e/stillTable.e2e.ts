import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {anotherWindow, frameOf, market, siteFrame, stillTables, stoppedClock} from './__test_support';

test('a reader of the still table in Vanilla meets the frame once it has applied their choices, with no wait to run out', async ({page}) => {
  await stoppedClock(page).showing(new Date('2026-12-10T12:00:00Z'));
  await market(page).answers();
  const vanilla = stillTables.vanilla(page);
  const assembly = await vanilla.assemblyHeld();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla&demos-numbers=set-2');
  await siteFrame(page).hydrated();
  await expect(vanilla.drawnInThePage).toBeVisible();

  assembly.letGo();

  await expect(vanilla.thisHour).toHaveText(['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20']);
  await expect(vanilla.shown).toBeVisible();
  await expect(vanilla.drawnInThePage).toHaveCount(0);
});

test('a reader of the still table in Vanilla keeps the numbers they chose when another window tells the frame other choices', async ({page}) => {
  const vanilla = stillTables.vanilla(page);
  await vanilla.open('dealt');
  await expect(vanilla.thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);

  await anotherWindow(page).tells(vanilla.shown, {widths: 'dealt', numbers: 'set-2'});

  await expect(vanilla.thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
});

test('a reader of the still table in Vanilla who reloads the frame finds their choices applied again, with no wait to run out', async ({page}) => {
  await stoppedClock(page).showing(new Date('2026-12-10T12:00:00Z'));
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const vanilla = stillTables.vanilla(page);
  await vanilla.showOtherNumbers();
  await expect(vanilla.thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);

  await frameOf(vanilla.shown).reloadUntilItHasThePagesChoices();

  await expect(vanilla.thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
  await expect(vanilla.shown).toBeVisible();
  await expect(vanilla.drawnInThePage).toHaveCount(0);
});

test('a reader of the still table in Vanilla who asks for other numbers finds the first set in its cells', {tag: '@webkit'}, async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const {thisHour, showOtherNumbers} = stillTables.vanilla(page);
  await expect(thisHour).toHaveText(market(page).thisHour);

  await showOtherNumbers();

  await expect(thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
});

test('a reader of the still table in Vanilla whose market refuses no longer sees the line saying so once they ask for other numbers', async ({page}) => {
  await market(page).refuses();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const {refusal, thisHour, showOtherNumbers} = stillTables.vanilla(page);
  await expect(refusal).toBeVisible();

  await showOtherNumbers();

  await expect(thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
  await expect(refusal).toBeHidden();
});

for (const [world, build] of [['react', 'React'], ['vanilla', 'Vanilla']] as const) {
  test(`a reader of the still table in ${build}, its columns sized by what is in them, sees vwap move with the numbers`, {tag: '@webkit'},
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('sized');
      await expect(still.tradesThisHour).toHaveText('702');
      const before = await still.vwapStartsAt();

      await still.showOtherNumbers();

      await expect(still.tradesThisHour).toHaveText('755');
      expect(await still.vwapStartsAt()).not.toBe(before);
    });
}

test('a reader of the still table in React, its columns dealt by the style sheet, sees vwap hold still',
  async ({page}) => {
    const still = stillTables.react(page);
    await still.open('dealt');
    await expect(still.tradesThisHour).toHaveText('702');
    const before = await still.vwapStartsAt();

    await still.showOtherNumbers();

    await expect(still.tradesThisHour).toHaveText('755');
    expect(await still.vwapStartsAt()).toBe(before);
  });

test('a reader of the still table in Vanilla who changes its columns from sized to dealt sees vwap hold still', {tag: '@webkit'},
  async ({page}) => {
    const still = stillTables.vanilla(page);
    await still.open('sized');
    await expect(still.tradesThisHour).toHaveText('702');

    await still.chooseWidths('dealt');
    await still.showOtherNumbers();
    await expect(still.tradesThisHour).toHaveText('755');
    const before = await still.vwapStartsAt();
    await still.showOtherNumbers();

    await expect(still.tradesThisHour).toHaveText('790');
    expect(await still.vwapStartsAt()).toBe(before);
  });

for (const [world, build] of [['react', 'React'], ['vanilla', 'Vanilla']] as const) {
  test(`a reader of the still table in ${build} whose arrow presses outrun the page still ends on the last one`, {tag: '@webkit'},
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('sized');
      await still.numberAt('last 5 minutes', 'trades').click();
      await expect(still.whatAScreenReaderSays).toHaveText(/last 5 minutes, trades/);

      await Promise.all([
        'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowLeft'
      ].map(key => page.keyboard.press(key)));

      await expect(still.numberAt('this hour', 'sells')).toBeFocused();
      await expect(still.whatAScreenReaderSays).toHaveText(/this hour, sells/);
    });
}

const vwapSaid = 'A screen reader says: last 5 minutes, vwap, $97,405.66';

const pressedAnotherAfterChangingTheNumbers = async (page: Page) => {
  const still = stillTables.vanilla(page);
  await still.followsALinkToANumber('five-minutes,vwap');
  await still.showOtherNumbers();
  await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,421.37');
  await still.numberAt('this hour', 'trades').click();
  await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: this hour, trades, 755');
  return still;
};

test('a reader of the still table in Vanilla who presses a number reads what a screen reader says of it, and a link to it', {tag: '@webkit'},
  async ({page}) => {
    const still = stillTables.vanilla(page);
    await still.open('sized');
    await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: press a number in the table.');

    await still.numberAt('last 5 minutes', 'vwap').click();

    await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
    await expect(page).toHaveURL(/demos-pressed=five-minutes(,|%2C)vwap/);
  });

test('a reader of the still table in Vanilla who goes Back to an earlier number moves on from it with the arrow keys', {tag: '@firefox'},
  async ({page}) => {
    const still = await pressedAnotherAfterChangingTheNumbers(page);

    await page.goBack();
    await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
    await page.keyboard.press('ArrowDown');

    await expect(still.numberAt('last 15 minutes', 'vwap')).toBeFocused();
  });

test('a reader of the still table in Vanilla who goes Back to before they pressed a number is asked for one, and Tab reaches the first', {tag: '@firefox'},
  async ({page}) => {
    const still = stillTables.vanilla(page);
    await still.open('sized');
    await still.showOtherNumbers();
    await still.numberAt('this hour', 'trades').click();
    await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: this hour, trades, 755');

    await page.goBack();

    await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: press a number in the table.');
    await still.section.focus();
    await page.keyboard.press('Tab');
    await expect(still.numberAt('this minute', 'trades')).toBeFocused();
  });

test('a reader who has left the still table in Vanilla for a control outside it stays on that control on Back', {tag: '@firefox'},
  async ({page}) => {
    const still = await pressedAnotherAfterChangingTheNumbers(page);
    await still.otherNumbers.focus();

    await page.goBack();

    await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
    await expect(still.otherNumbers).toBeFocused();
  });

test('a reader of the still table in Vanilla who reloads the frame finds the number they pressed still said', async ({page}) => {
  const vanilla = stillTables.vanilla(page);
  await vanilla.open('sized');
  await vanilla.numberAt('last 5 minutes', 'vwap').click();
  await expect(vanilla.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,405.66');

  await vanilla.reloadsTheFrame();

  await expect(vanilla.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,405.66');
  await vanilla.section.focus();
  await page.keyboard.press('Tab');
  await expect(vanilla.numberAt('last 5 minutes', 'vwap')).toBeFocused();
});
