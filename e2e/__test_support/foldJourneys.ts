import {expect} from '@playwright/test';
import type {Part} from './accordions';
import {assertionPatience} from './patience';

const showsItsText = (part: Part): Promise<void> => expect(async () => {
  await part.comesIntoView();
  await expect(part.words).toBeVisible({timeout: 500});
  await expect(part.words).toBeInViewport({timeout: 500});
}).toPass({timeout: assertionPatience});

export const foldJourneys = {showsItsText};
