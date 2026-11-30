import {expect} from '@playwright/test';
import {not} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {theNeed} from './__test_support';

const theNeedsPage = 'demos/tables/the-need-and-its-clues/';

const elements =
  /\b(elements?|tables?|columns?|rows?|cells?|headers?|lists?|grids?|charts?|menus?|buttons?|links?|dialogs?|inputs?|forms?)\b/i;

test('a reader finds the words each need quotes in what the trader said', async ({page}) => {
  await page.goto(theNeedsPage);
  const {quote, wordsQuoted} = theNeed(page);

  await expect(wordsQuoted).toHaveCount(6);
  const said = await quote.innerText();
  const phrases = (await wordsQuoted.allInnerTexts()).map(words => words.replace(/^“|”$/g, ''));

  expect(phrases.filter(phrase => not(said.includes(phrase)))).toEqual([]);
});

test('a reader of the need meets no need that names a table or any other element', async ({page}) => {
  await page.goto(theNeedsPage);
  const {needs} = theNeed(page);

  await expect(needs).toHaveCount(6);

  expect((await needs.allInnerTexts()).filter(need => elements.test(need))).toEqual([]);
});

test('a reader follows what this tab builds on to the charts tab', async ({page}) => {
  await page.goto(theNeedsPage);

  await theNeed(page).buildsOn('charts tab').click();

  await expect(page).toHaveURL(/demos\/charts\/$/);
});
