import type {Page} from '@playwright/test';

export const stackingQuestion = (page: Page) => {
  const part = page.getByRole('region', {name: 'Which card is on top?'});
  const named = 'show the answer';
  const reveal = part.getByRole('group', {name: named});
  const summary = reveal.getByText(named);
  return {
    summary,
    answer: reveal.getByRole('paragraph')
  };
};
