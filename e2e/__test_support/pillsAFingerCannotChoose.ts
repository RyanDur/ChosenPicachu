import {not} from '@ryandur/sand';
import type {Page} from '@playwright/test';
import {assertionPatience} from './patience';
import {finger} from './finger';
import {pillSwitch} from './pills';
import {siteFrame} from './site';

const groupAttached = (page: Page, group: string): Promise<void> =>
  page.getByRole('group', {name: group, exact: true, includeHidden: true}).first()
    .getByRole('radio', {includeHidden: true}).first().waitFor({state: 'attached'});

const chosenWithinAMoment = (page: Page, group: string, name: string): Promise<boolean> => page.getByRole('group', {name: group, exact: true}).first()
  .getByRole('radio', {name, exact: true, checked: true, includeHidden: true})
  .waitFor({state: 'attached', timeout: assertionPatience})
  .then(() => true, () => false);

export const pillsAFingerCannotChoose = async (page: Page, group: string): Promise<string[]> => {
  await siteFrame(page).hydrated();
  await groupAttached(page, group);
  const pills = pillSwitch(page, group);
  const [names, startedOn] = [await pills.names(), await pills.chosen()];
  const unchosen: string[] = names.length < 2 ? ['fewer than two pills'] : [];
  const eachTapMovesTheChoice = [...names.filter(name => name !== startedOn), startedOn];

  for (const name of eachTapMovesTheChoice) {
    await finger.tap(page, pills.wordsOf(name));
    if (not(await chosenWithinAMoment(page, group, name))) unchosen.push(name);
  }
  return unchosen;
};
