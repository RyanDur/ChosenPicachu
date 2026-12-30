import {maybe, not} from '@ryandur/sand';
import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {dragReadings} from './dragReadings';
import {assertionPatience} from './patience';
import {paintWait} from './paintWait';

const fingerReach = 44;

const miss = fingerReach / 2 - 2;

const tap = async (page: Page, aimedAt: Locator): Promise<void> => {
  await aimedAt.click({trial: true});
  await dragReadings.centeredInView(aimedAt);
  // Chromium moves an anchored box to its scrolled place only when it next renders a frame.
  await paintWait.twoFrames(page);
  const box = await boxOf(aimedAt, 'nothing on screen to tap');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2 + miss);
};

const wordsOf = (control: Locator): Locator => control.getByText(/\S/).first();

const tapTheWordsOf = (page: Page, control: Locator): Promise<void> => tap(page, wordsOf(control));

const showsAParagraphOrAList = (fold: Locator): Promise<boolean> =>
  fold.getByRole('paragraph').or(fold.getByRole('list')).first().waitFor({timeout: assertionPatience})
    .then(() => true, () => false);

const foldsLeftShut = async (page: Page, folds: Locator[]): Promise<string[]> => {
  const shut: string[] = [];
  for (const fold of folds) {
    await tapTheWordsOf(page, fold);
    if (not(await showsAParagraphOrAList(fold))) {
      shut.push(maybe(await wordsOf(fold).textContent()).orElse(''));
    }
  }
  return shut;
};

export const finger = {miss, tap, tapTheWordsOf, foldsLeftShut};
