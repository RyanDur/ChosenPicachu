import {Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {type Card, type Step, hydration, pileSteps, siteFrame, stackingPile, whichCardIsOnTop} from './__test_support';

const partOne = 'demos/z-index/why-third-is-on-top/';

test('the tab’s pile opens on its cards running down the page, none over another, with First at the top and Third at the bottom', async ({page}) => {
  const pile = pileSteps(page);

  await page.goto('demos/z-index/');

  await expect(pile.step('1 · Block')).toBeChecked();
  await expect.poll(pile.howTheCardsSit).toBe('down the page');
  await expect(pile.verdict).toHaveText('First is at the top and Third is at the bottom.');
});

test('stepping the tab’s pile to inline sets its cards along one line, with the tag that changed in its HTML', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/');

  await pile.stepsTo('2 · Inline');

  await expect.poll(pile.howTheCardsSit).toBe('along a line');
  await expect(pile.verdict).toHaveText('First is first on the line and Third is last.');
  await expect(pile.html).toContainText('<span>First</span>');
});

test('stepping the tab’s pile on from inline to the overlap draws the cards over one another, with Third on top', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=inline');

  await pile.stepsTo('3 · Overlap');

  await expect.poll(pile.cardsFromTheTop).toEqual(['Third', 'Second', 'First']);
  await expect(pile.verdict).toHaveText('Third is on top. It comes last in the code.');
  await expect(pile.css).toContainText('position: absolute;');
});

test('the tab’s pile saved with the old name for its step opens at that step, and reads with the new name', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?pile=overlap');

  await expect(page).toHaveURL(/\/demos\/z-index\/\?demos-pile=overlap$/);
  await expect(pile.verdict).toHaveText('Third is on top. It comes last in the code.');
});

test('the tab’s pile saved with the old name for its lines opens with the lines in that order, and reads with the new name', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap&lines=third,first,second');

  await expect(page).toHaveURL(/\/demos\/z-index\/\?demos-pile=overlap&demos-lines=third,first,second$/);
  await expect(pile.verdict).toHaveText('Second is on top. It comes last in the code.');
});

test('stepping the tab’s pile back from a z-index to inline takes the card raised out of the address', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=z-index&demos-raised=first');

  await pile.stepsTo('2 · Inline');

  await expect(page).toHaveURL(/[?&]demos-pile=inline$/);
  await expect(page).not.toHaveURL(/demos-raised=/);
});

test('moving Third’s line in the tab’s pile above Second’s puts Second on top, as the line now last in the code, and says where Third’s line landed', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap');

  await pile.movesTheLineOf('Third', 'up');

  await expect.poll(pile.cardsFromTheTop).toEqual(['Second', 'Third', 'First']);
  await expect(pile.verdict).toHaveText('Third’s line is now second of three. Second is on top. It comes last in the code.');
});

test('every step of the tab’s pile offers a way to move each card’s line, and says what to watch', async ({page}) => {
  const pile = pileSteps(page);
  const hints: [Step, string][] = [
    ['1 · Block', 'Move a line up or down and watch where its card sits.'],
    ['2 · Inline', 'Move a line up or down and watch where its card sits.'],
    ['3 · Overlap', 'Move a line up or down and watch the pile.'],
    ['4 · Z-index', 'Move a line up or down and watch the pile.']
  ];
  await page.goto('demos/z-index/');

  for (const [step, hint] of hints) {
    await pile.stepsTo(step);
    await expect.soft(pile.arrow('First', 'down'), `${step}: First’s line moves down`).toBeVisible();
    await expect.soft(pile.arrow('Second', 'up'), `${step}: Second’s line moves up`).toBeVisible();
    await expect.soft(pile.arrow('Second', 'down'), `${step}: Second’s line moves down`).toBeVisible();
    await expect.soft(pile.arrow('Third', 'up'), `${step}: Third’s line moves up`).toBeVisible();
    await expect.soft(pile.hint, `${step}: the hint`).toHaveText(hint);
  }
});

test('the first line of the tab’s pile offers no way up, and the last no way down', async ({page}) => {
  const pile = pileSteps(page);

  await page.goto('demos/z-index/?demos-pile=overlap');

  await expect(pile.arrow('First', 'down')).toBeVisible();
  await expect(pile.arrow('First', 'up')).toHaveCount(0);
  await expect(pile.arrow('Third', 'up')).toBeVisible();
  await expect(pile.arrow('Third', 'down')).toHaveCount(0);
});

test('moving the raised card’s line down in the tab’s pile leaves it on top', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=z-index&demos-raised=first');

  await pile.movesTheLineOf('First', 'down');

  await expect.poll(pile.cardsFromTheTop).toEqual(['First', 'Third', 'Second']);
  await expect(pile.verdict).toHaveText('First’s line is now second of three. First is on top. Its z-index outranks the order in the code.');
});

test('moving a line in the tab’s pile at the block step changes which card is at the top', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/');

  await pile.movesTheLineOf('First', 'down');

  await expect(pile.verdict).toHaveText('First’s line is now second of three. Second is at the top and Third is at the bottom.');
});

test('pressing a line’s arrow in the tab’s pile by keyboard moves the line one place, and the focus stays on that arrow', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap');
  await siteFrame(page).hydrated();
  await pile.arrow('First', 'down').focus();

  await page.keyboard.press('Enter');

  await expect(pile.html).toContainText(/Second.*First.*Third/s);
  await expect(pile.arrow('First', 'down')).toBeFocused();
});

test('moving a line to the top of the tab’s pile by keyboard keeps the focus on that line, on its way back down', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap');
  await siteFrame(page).hydrated();
  await pile.arrow('Second', 'up').focus();

  await page.keyboard.press('Enter');

  await expect(pile.arrow('Second', 'down')).toBeFocused();
});

test('given the tab’s pile before its script runs, a line’s arrow is disabled; once the script runs, it moves the line', async ({page}) => {
  const address = 'demos/z-index/?demos-pile=overlap';
  await hydration(page).holdBack(address);
  await page.goto(address);
  const pile = pileSteps(page);

  await expect(pile.arrow('Third', 'up')).toBeDisabled();
  await hydration(page).release();

  await pile.movesTheLineOf('Third', 'up');
  await expect.poll(pile.cardsFromTheTop).toEqual(['Second', 'Third', 'First']);
});

test('going back after moving a line in the tab’s pile puts the line back, and no longer says where it landed', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap');
  await pile.movesTheLineOf('Third', 'up');
  await expect(pile.verdict).toHaveText('Third’s line is now second of three. Second is on top. It comes last in the code.');

  await page.goBack();

  await expect(pile.verdict).toHaveText('Third is on top. It comes last in the code.');
});

test('giving a card a z-index after moving a line in the tab’s pile no longer says where the line landed', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=z-index');
  await pile.movesTheLineOf('Third', 'up');

  await pile.givesAZIndexTo('First');

  await expect(pile.verdict).toHaveText('First is on top. Its z-index outranks the order in the code.');
});

test('reloading the tab’s pile after moving a line still says where the line landed, in the order the address keeps', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap');
  await pile.movesTheLineOf('Third', 'up');
  await expect(page).toHaveURL(/[?&]demos-lines=/);

  await page.reload();

  await siteFrame(page).hydrated();
  await expect(pile.verdict).toHaveText('Third’s line is now second of three. Second is on top. It comes last in the code.');
});

test('a link copied after moving a line in the tab’s pile opens with the lines in the same order', async ({page}) => {
  await page.goto('demos/z-index/?demos-pile=overlap');
  await pileSteps(page).movesTheLineOf('First', 'down');
  await expect(page).toHaveURL(/[?&]demos-lines=/);
  const elsewhere = await page.context().newPage();

  await elsewhere.goto(page.url());

  const pile = pileSteps(elsewhere);
  await expect.poll(pile.cardsFromTheTop).toEqual(['Third', 'First', 'Second']);
  await expect(pile.verdict).toHaveText('Third is on top. It comes last in the code.');
});

const givenAZIndexLandsOnTop = async (page: Page, giving: () => Promise<void>, fromTheTop: Card[]): Promise<void> => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/');
  await pile.stepsTo('4 · Z-index');

  await giving();

  await expect.poll(pile.cardsFromTheTop).toEqual(fromTheTop);
  await expect(pile.verdict).toHaveText(`${fromTheTop[0]} is on top. Its z-index outranks the order in the code.`);
  await expect(pile.css).toContainText('z-index: 1;');
};

test('First given a z-index by a pointer comes to the top of the tab’s pile, with the rule that did it', ({page}) =>
  givenAZIndexLandsOnTop(page, () => pileSteps(page).givesAZIndexTo('First'), ['First', 'Third', 'Second']));

test('Third given a z-index stays on top of the tab’s pile, and the sentence says its z-index and its place in the code agree', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/');
  await pile.stepsTo('4 · Z-index');

  await pile.givesAZIndexTo('Third');

  await expect.poll(pile.cardsFromTheTop).toEqual(['Third', 'Second', 'First']);
  await expect(pile.verdict).toHaveText('Third is on top. Its z-index and its place in the code agree.');
});

test('First given a z-index after its line moves to the bottom of the code, and the sentence says its z-index and its place in the code agree', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=z-index');
  await pile.movesTheLineOf('First', 'down');
  await pile.movesTheLineOf('First', 'down');

  await pile.givesAZIndexTo('First');

  await expect.poll(pile.cardsFromTheTop).toEqual(['First', 'Third', 'Second']);
  await expect(pile.verdict).toHaveText('First is on top. Its z-index and its place in the code agree.');
});

test('a copied address opens the tab’s pile on the step it names', async ({page}) => {
  const pile = pileSteps(page);

  await page.goto('demos/z-index/?demos-pile=z-index');

  await expect(pile.step('4 · Z-index')).toBeChecked();
  await expect(pile.verdict).toHaveText('Third is on top. It comes last in the code.');
});

test('Back steps the tab’s pile back to the step before', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-pile=overlap');
  await pile.stepsTo('4 · Z-index');
  await expect(pile.step('4 · Z-index')).toBeChecked();

  await page.goBack();

  await expect(pile.step('3 · Overlap')).toBeChecked();
});

test('Second given a z-index by the keyboard comes to the top of the tab’s pile, with the rule that did it', ({page}) =>
  givenAZIndexLandsOnTop(page, () => pileSteps(page).givesAZIndexByKeyboardTo('Second'), ['Second', 'Third', 'First']));

test('taking First’s z-index away puts Third back on top of the tab’s pile', async ({page}) => {
  const pile = pileSteps(page);
  await page.goto('demos/z-index/?demos-raised=first');
  await expect.poll(pile.cardsFromTheTop).toEqual(['First', 'Third', 'Second']);

  await pile.givesAZIndexTo('None');

  await expect.poll(pile.cardsFromTheTop).toEqual(['Third', 'Second', 'First']);
  await expect(pile.css).not.toContainText('z-index');
});

test('First raised while part one’s pile is spread covers no other card, so the raise changes nothing the reader sees', async ({page}) => {
  await page.goto(partOne);
  const pile = stackingPile(page);
  await pile.expand();

  await pile.raise('First');

  await expect(page).toHaveURL(/\?demos-raised=first$/);
  await expect.poll(pile.cardsFromTheTopAtEachCard).toEqual([['First'], ['Second'], ['Third']]);
});

test('Second raised while part one’s pile is spread comes down on top when it is collapsed', async ({page}) => {
  await page.goto(partOne);
  const pile = stackingPile(page);
  await pile.expand();

  await pile.raise('Second');
  await pile.collapse();

  await expect.poll(() => pile.cardsFromTheTop()).toEqual(['Second', 'Third', 'First']);
});

test('the reader asks for the answer to which card is on top from the keyboard, and hears the question, the answer, then the drawing', async ({page}) => {
  const asking = whichCardIsOnTop(page);
  await page.goto('demos/z-index/why-a-fixed-banner-still-loses/');
  await siteFrame(page).hydrated();
  await expect(asking.answer).toBeHidden();

  await asking.askFromTheKeyboard();

  await expect(asking.answer).toBeVisible();
  await expect.poll(asking.readInOrder).toEqual(['question', 'answer', 'drawing']);
});

test('given part one before its script runs, the pile’s Expand is disabled; once the script runs, the first press expands the pile', async ({page}) => {
  await hydration(page).holdBack(partOne);
  await page.goto(partOne);
  const pile = stackingPile(page);

  await expect(pile.expander).toBeDisabled();
  await hydration(page).release();

  await pile.expander.click();

  await expect(pile.collapser).toBeVisible();
});
