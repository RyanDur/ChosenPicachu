import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {anotherWindow, frameOf, market, pillSwitch, siteFrame, stillTables, stoppedClock} from './__test_support';

test('a reader of the still table in React finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=react');
  await siteFrame(page).hydrated();

  await expect(stillTables.react(page).thisHour).toHaveText(market(page).thisHour);
});

test('a reader of the still table in Vanilla finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();

  await expect(stillTables.vanilla(page).thisHour).toHaveText(market(page).thisHour);
});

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

  await frameOf(vanilla.shown).reload();

  await expect(vanilla.thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
  await expect(vanilla.shown).toBeVisible();
  await expect(vanilla.drawnInThePage).toHaveCount(0);
});

test('a reader of the still table in Vanilla whose market refuses after the table is drawn sees the line saying so', async ({page}) => {
  const refused = Promise.withResolvers<void>();
  await page.route('**/trade-history/products/*/trades*', async route => {
    await refused.promise;
    await route.fulfill({status: 500, json: []});
  });
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const vanilla = stillTables.vanilla(page);
  await vanilla.table.waitFor();

  refused.resolve();

  await expect(vanilla.refusal).toBeVisible();
});

test('a reader of the still table in Vanilla who asks for other numbers finds the first set in its cells', async ({page}) => {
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

test('a reader of the still table in Vanilla whose market is still quiet is told it is no longer busy once they ask for other numbers', async ({page}) => {
  await market(page).keepsItsHistoryQuiet();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const {table, thisHour, showOtherNumbers} = stillTables.vanilla(page);
  await expect(table).toHaveAttribute('aria-busy', 'true');

  await showOtherNumbers();

  await expect(thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
  await expect(table).toHaveAttribute('aria-busy', 'false');
});

for (const [world, build] of [['react', 'React'], ['vanilla', 'Vanilla']] as const) {
  test(`a reader of the still table in ${build}, its columns sized by what is in them, sees vwap move with the numbers`,
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('sized');
      await expect(still.thisHour.first()).toHaveText('702');
      const before = await still.vwapStartsAt();

      await still.showOtherNumbers();

      await expect(still.thisHour.first()).toHaveText('755');
      expect(await still.vwapStartsAt()).not.toBe(before);
    });

  test(`a reader of the still table in ${build}, its columns dealt by the style sheet, sees vwap hold still`,
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('dealt');
      await expect(still.thisHour.first()).toHaveText('702');
      const before = await still.vwapStartsAt();

      await still.showOtherNumbers();

      await expect(still.thisHour.first()).toHaveText('755');
      expect(await still.vwapStartsAt()).toBe(before);
    });
}

test('a reader of the still table in Vanilla who changes its columns from sized to dealt sees vwap hold still',
  async ({page}) => {
    const still = stillTables.vanilla(page);
    await still.open('sized');
    await expect(still.thisHour.first()).toHaveText('702');

    await still.chooseWidths('dealt');
    await still.showOtherNumbers();
    await expect(still.thisHour.first()).toHaveText('755');
    const before = await still.vwapStartsAt();
    await still.showOtherNumbers();

    await expect(still.thisHour.first()).toHaveText('790');
    expect(await still.vwapStartsAt()).toBe(before);
  });

for (const [world, build] of [['react', 'React'], ['vanilla', 'Vanilla']] as const) {
  const address = `demos/tables/the-still-table/?demos-world=${world}&demos-numbers=set-1`;
  const vwapSaid = 'A screen reader says: last 5 minutes, vwap, $97,405.66';

  const pressedAnotherAfterChangingTheNumbers = async (page: Page) => {
    await market(page).answers();
    await page.goto(`${address}&demos-pressed=five-minutes,vwap`);
    await siteFrame(page).hydrated();
    const still = stillTables[world](page);
    await still.showOtherNumbers();
    await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,421.37');
    await still.numberAt('this hour', 'trades').click();
    await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: this hour, trades, 755');
    return still;
  };

  test(`a reader of the still table in ${build} who presses a number reads what a screen reader says of it, and a link to it`,
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('sized');
      await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: press a number in the table.');

      await still.numberAt('last 5 minutes', 'vwap').click();

      await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
      await expect(page).toHaveURL(/demos-pressed=five-minutes(,|%2C)vwap/);
    });

  test(`a reader of the still table in ${build} moves from number to number with the arrow keys, and stops at the edge`,
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('sized');
      await still.numberAt('last 5 minutes', 'vwap').click();

      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowDown');

      await expect(still.numberAt('last 15 minutes', 'change')).toBeFocused();
      await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: last 15 minutes, change, -$4.02');
    });

  test(`a reader of the still table in ${build} whose arrow presses outrun the page still ends on the last one`,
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

  test(`a reader of the still table in ${build} who only tabs to a number is still asked for one, until they press Space`,
    async ({page}) => {
      const still = stillTables[world](page);
      await still.open('sized');
      await still.section.focus();

      await page.keyboard.press('Tab');
      await expect(still.numberAt('this minute', 'trades')).toBeFocused();
      await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: press a number in the table.');

      await page.keyboard.press('Space');
      await expect(still.whatAScreenReaderSays).toHaveText('A screen reader says: this minute, trades, 12');
    });

  test(`a reader who opens a link to a number of the still table in ${build} reads it, and Tab lands on it`,
    async ({page}) => {
      await market(page).answers();
      await page.goto(`${address}&demos-pressed=five-minutes,vwap`);
      await siteFrame(page).hydrated();
      const still = stillTables[world](page);

      await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
      await expect(still.shown).toBeVisible();
      await expect(still.numberAt('last 5 minutes', 'vwap')).not.toBeFocused();
      await still.section.focus();
      await page.keyboard.press('Tab');
      await expect(still.numberAt('last 5 minutes', 'vwap')).toBeFocused();
    });

  test(`a reader of the still table in ${build} who presses another number after changing the numbers finds the first again on Back`,
    async ({page}) => {
      const still = await pressedAnotherAfterChangingTheNumbers(page);

      await page.goBack();

      await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
      await expect(page).toHaveURL(/demos-pressed=five-minutes(,|%2C)vwap/);
    });

  test(`a reader of the still table in ${build} who goes Back to an earlier number moves on from it with the arrow keys`,
    async ({page}) => {
      const still = await pressedAnotherAfterChangingTheNumbers(page);

      await page.goBack();
      await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
      await page.keyboard.press('ArrowDown');

      await expect(still.numberAt('last 15 minutes', 'vwap')).toBeFocused();
    });

  test(`a reader of the still table in ${build} who goes Back to before they pressed a number is asked for one, and Tab reaches the first`,
    async ({page}) => {
      const still = stillTables[world](page);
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

  test(`a reader who has left the still table in ${build} for a control outside it stays on that control on Back`,
    async ({page}) => {
      const still = await pressedAnotherAfterChangingTheNumbers(page);
      await still.otherNumbers.focus();

      await page.goBack();

      await expect(still.whatAScreenReaderSays).toHaveText(vwapSaid);
      await expect(still.otherNumbers).toBeFocused();
    });
}

test('a reader of the still table in Vanilla who reloads the frame finds the number they pressed still said', async ({page}) => {
  const vanilla = stillTables.vanilla(page);
  await vanilla.open('sized');
  await vanilla.numberAt('last 5 minutes', 'vwap').click();
  await expect(vanilla.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,405.66');

  await frameOf(vanilla.shown).reload();

  await expect(vanilla.whatAScreenReaderSays).toHaveText('A screen reader says: last 5 minutes, vwap, $97,405.66');
  await expect(vanilla.shown).toBeVisible();
  await vanilla.section.focus();
  await page.keyboard.press('Tab');
  await expect(vanilla.numberAt('last 5 minutes', 'vwap')).toBeFocused();
});
