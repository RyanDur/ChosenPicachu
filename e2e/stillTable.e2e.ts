import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {secondWindow, standInMarket, siteFrame, stillTables, stoppedClock} from './__test_support';

const vwapSaid = 'A screen reader says: last 5 minutes, vwap, $97,405.66';
const theSecondSet = ['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20'];

test('a reader of the still table in Vanilla meets the frame once it has applied their choices, with no wait to run out', async ({page}) => {
  await stoppedClock(page).showing(new Date('2026-12-10T12:00:00Z'));
  await standInMarket(page).answers();
  const vanilla = stillTables.vanilla(page);
  const assembly = await vanilla.assemblyHeld();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla&demos-numbers=set-2');
  await siteFrame(page).hydrated();
  await expect(vanilla.drawnInThePage).toBeVisible();

  assembly.letGo();

  await expect(vanilla.thisHour).toHaveText(theSecondSet);
  await expect(vanilla.shown).toBeVisible();
  await expect(vanilla.drawnInThePage).toHaveCount(0);
});

test('a reader of the still table in Vanilla keeps the numbers and the pressed cell they chose when another window tells the frame other choices, and when they reload the frame, with no wait to run out', async ({page}) => {
  await stoppedClock(page).showing(new Date('2026-12-10T12:00:00Z'));
  const vanilla = stillTables.vanilla(page);
  await vanilla.open('sized');
  await vanilla.showOtherNumbers();
  await expect(vanilla.thisHour).toHaveText(theSecondSet);
  await vanilla.numberAt('last 5 minutes', 'vwap').click();
  const vwapInTheSecondSet = 'A screen reader says: last 5 minutes, vwap, $97,421.37';
  await expect(vanilla.whatAScreenReaderSays).toHaveText(vwapInTheSecondSet);

  await test.step('another window tells the frame the third set', async () => {
    await secondWindow(page).tells(vanilla.shown, {widths: 'dealt', numbers: 'set-3'});

    await expect.soft(vanilla.thisHour).toHaveText(theSecondSet);
    await expect.soft(vanilla.whatAScreenReaderSays).toHaveText(vwapInTheSecondSet);
  });

  await test.step('the frame is reloaded', async () => {
    await vanilla.reloadsTheFrame();

    await expect(vanilla.thisHour).toHaveText(theSecondSet);
    await expect(vanilla.drawnInThePage).toHaveCount(0);
    await expect(vanilla.whatAScreenReaderSays).toHaveText(vwapInTheSecondSet);
    await vanilla.section.focus();
    await page.keyboard.press('Tab');
    await expect(vanilla.numberAt('last 5 minutes', 'vwap')).toBeFocused();
  });
});

test('a reader of the still table in Vanilla whose market refuses no longer sees the line saying so once they ask for other numbers', async ({page}) => {
  await standInMarket(page).refuses();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const {refusal, thisHour, showOtherNumbers} = stillTables.vanilla(page);
  await expect(refusal).toBeVisible();

  await showOtherNumbers();

  await expect(thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
  await expect(refusal).toBeHidden();
});

for (const [world, build] of [['react', 'React'], ['vanilla', 'Vanilla']] as const) {
  test(`a reader of the still table in ${build} asks for other numbers, which move vwap while the columns are sized by them and not once the style sheet deals them, and presses a number to hear it, on to the last by quick arrows`, {tag: '@webkit'}, async ({page}) => {
    const still = stillTables[world](page);
    await standInMarket(page).answers();
    await page.goto(`demos/tables/the-still-table/?demos-world=${world}&demos-widths=sized`);
    await siteFrame(page).hydrated();
    await expect(still.thisHour).toHaveText(stillTables.marketHourCells);

    await test.step('columns sized by what is in them move with the numbers', async () => {
      await still.showOtherNumbers();
      await expect(still.thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
      const before = await still.vwapStartsAt();

      await still.showOtherNumbers();

      await expect(still.tradesThisHour).toHaveText('755');
      expect.soft(await still.vwapStartsAt()).not.toBe(before);
    });

    await test.step('columns dealt by the style sheet hold still', async () => {
      await still.chooseWidths('dealt');
      await still.showOtherNumbers();
      await expect(still.tradesThisHour).toHaveText('790');
      await still.showOtherNumbers();
      await expect(still.tradesThisHour).toHaveText('702');
      const before = await still.vwapStartsAt();

      await still.showOtherNumbers();

      await expect(still.tradesThisHour).toHaveText('755');
      expect.soft(await still.vwapStartsAt()).toBe(before);
    });

    await test.step('a pressed number is said as a screen reader says it, and its link is in the address', async () => {
      await still.showOtherNumbers();
      await still.showOtherNumbers();
      await expect(still.tradesThisHour).toHaveText('702');
      await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: press a number in the table.');

      await still.numberAt('last 5 minutes', 'vwap').click();

      await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
      await expect(page).toHaveURL(/demos-pressed=five-minutes(,|%2C)vwap/);
    });

    await test.step('arrow presses that outrun the page still end on the last one', async () => {
      await Promise.all([
        'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight'
      ].map(key => page.keyboard.press(key)));

      await expect(still.numberAt('this hour', 'sells')).toBeFocused();
      await expect(still.whatAScreenReaderSays).toHaveText(/this hour, sells/);
    });
  });
}

const pressedAnotherAfterChangingTheNumbers = async (page: Page) => {
  const still = stillTables.vanilla(page);
  await still.followsALinkToANumber('five-minutes,vwap');
  await still.showOtherNumbers();
  await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,421.37');
  await still.numberAt('this hour', 'trades').click();
  await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: this hour, trades, 755');
  return still;
};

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
