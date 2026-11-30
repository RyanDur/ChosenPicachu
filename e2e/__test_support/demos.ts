import type {Page} from '@playwright/test';

export const demosPage = (page: Page) => ({
  recipeStory: page.getByRole('region', {name: /^build (it yourself: .+|the .+ yourself)$/}).getByRole('group').first()
});
