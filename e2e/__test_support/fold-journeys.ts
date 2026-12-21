import {expect} from '@playwright/test';
import {test as base} from './journey';
import {accordions, type Build, type Part} from './accordions';
import {assertionPatience} from './patience';

export const test = base.extend<object, {workerOfItsOwn: string}>({workerOfItsOwn: ['the accordions tab', {scope: 'worker', option: true}]});

export const layoutRounding = 1;

export const showsItsText = (part: Part): Promise<void> => expect(async () => {
  await part.comesIntoView();
  await expect(part.words).toBeInViewport({timeout: 500});
}).toPass({timeout: assertionPatience});

export const everyBuildJourneys = (builds: readonly Build[]): void => {
  for (const build of builds.filter(build => build !== 'the details build')) {
    test(`a keyboard reader opens the first fold of ${build} and reads its text`, async ({page}) => {
      await accordions.tab(page).goTo(build);
      const part = accordions.tab(page).firstPartOf(build);
      await expect(part.fold).toBeVisible();

      await part.openByKeyboard();

      await expect.poll(part.isOpen).toBe(true);
      await showsItsText(part);
    });
  }
};

export const openAndCloseJourneys = (builds: readonly Build[]): void => {
  for (const build of builds) {
    test(`a reader opens a part of ${build}, closes it again, and its text goes`, async ({page}) => {
      await accordions.tab(page).goTo(build);
      const part = accordions.tab(page).firstPartOf(build);
      await part.open();
      await showsItsText(part);

      await part.close();

      await expect(part.words).toBeHidden();
    });
  }
};
