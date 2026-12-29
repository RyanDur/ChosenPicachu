import {expect} from '@playwright/test';
import type {Fold} from './accordions';
import {assertionPatience} from './patience';

const showsIn = (fold: Fold): Promise<void> => expect(async () => {
  await fold.comesIntoView();
  await expect(fold.words).toBeVisible({timeout: 500});
  await expect(fold.words).toBeInViewport({timeout: 500});
}).toPass({timeout: assertionPatience});

export const foldText = {showsIn};
