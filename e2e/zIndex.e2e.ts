import {Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {type Card, paintOrderExhibit, pileExhibit, siteFrame} from './__test_support';

const partOne = 'demos/z-index/why-third-is-on-top/';

test('the tab’s pile opens on its cards running down the page, none over another, with First at the top and Third at the bottom', async ({page}) => {
  const pile = pileExhibit(page);

  await page.goto('demos/z-index/');

  await expect(pile.step('1 · Block')).toBeChecked();
  await expect.poll(pile.howTheCardsSit).toBe('down the page');
  await expect(pile.verdict).toHaveText('First is at the top and Third is at the bottom.');
});

test('stepping the tab’s pile to inline sets its cards along one line', async ({page}) => {
  const pile = pileExhibit(page);
  await page.goto('demos/z-index/');

  await pile.stepsTo('2 · Inline');

  await expect.poll(pile.howTheCardsSit).toBe('along a line');
  await expect(pile.verdict).toHaveText('First is first on the line and Third is last.');
});

test('stepping the tab’s pile on from inline to the overlap draws the cards over one another, with Third on top', async ({page}) => {
  const pile = pileExhibit(page);
  await page.goto('demos/z-index/?demos-pile=inline');

  await pile.stepsTo('3 · Overlap');

  await expect.poll(pile.isOnTop('Third')).toBe(true);
  await expect(pile.verdict).toHaveText('Third is on top. It comes last in the code.');
});

test('the first line of the tab’s pile offers no way up, and the last no way down', async ({page}) => {
  const pile = pileExhibit(page);

  await page.goto('demos/z-index/?demos-pile=overlap');

  await expect(pile.arrow('First', 'down')).toBeVisible();
  await expect(pile.arrow('First', 'up')).toHaveCount(0);
  await expect(pile.arrow('Third', 'up')).toBeVisible();
  await expect(pile.arrow('Third', 'down')).toHaveCount(0);
});

test('pressing a line’s arrow in the tab’s pile by keyboard moves the line one place, and the focus stays on that arrow', async ({page}) => {
  const pile = pileExhibit(page);
  await page.goto('demos/z-index/?demos-pile=overlap');

  await pile.movesByKeyboard('First', 'down');

  await expect(pile.verdict).toHaveText('First’s line is now second of three. Third is on top. It comes last in the code.');
  await expect(pile.arrow('First', 'down')).toBeFocused();
});

test('reloading the tab’s pile after moving a line still says where the line landed, in the order the address keeps', async ({page}) => {
  const pile = pileExhibit(page);
  await page.goto('demos/z-index/?demos-pile=overlap');
  await pile.movesTheLineOf('Third', 'up');
  await expect(page).toHaveURL(/[?&]demos-lines=/);

  await page.reload();

  await siteFrame(page).hydrated();
  await expect(pile.verdict).toHaveText('Third’s line is now second of three. Second is on top. It comes last in the code.');
});

const givenAZIndexLandsOnTop = async (page: Page, giving: () => Promise<void>, given: Card): Promise<void> => {
  const pile = pileExhibit(page);
  await page.goto('demos/z-index/');
  await pile.stepsTo('4 · Z-index');

  await giving();

  await expect.poll(pile.isOnTop(given)).toBe(true);
  await expect(pile.verdict).toHaveText(`${given} is on top. Its z-index outranks the order in the code.`);
};

test('First given a z-index by a pointer comes to the top of the tab’s pile, and the page says why', ({page}) =>
  givenAZIndexLandsOnTop(page, () => pileExhibit(page).givesAZIndexTo('First'), 'First'));

test('First raised while part one’s pile is spread covers no other card, so the raise changes nothing the reader sees', async ({page}) => {
  await page.goto(partOne);
  const pile = paintOrderExhibit(page);
  await pile.expand();

  await pile.raise('First');

  await expect(page).toHaveURL(/\?demos-pile-cards=expanded&demos-raised=first$/);
  await expect.poll(pile.noTwoCardsMeet).toBe(true);
  await expect.poll(pile.takesAPress('First')).toBe(true);
  await expect.poll(pile.takesAPress('Second')).toBe(true);
  await expect.poll(pile.takesAPress('Third')).toBe(true);
});

test('Second raised while part one’s pile is spread comes down on top when it is collapsed', async ({page}) => {
  await page.goto(partOne);
  const pile = paintOrderExhibit(page);
  await pile.expand();

  await pile.raise('Second');
  await pile.collapse();

  await expect.poll(pile.isOnTop('Second')).toBe(true);
});
