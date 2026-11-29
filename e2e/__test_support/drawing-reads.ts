import type {Locator} from '@playwright/test';

export type OnTop = 'the list' | 'card B' | 'neither' | 'not drawn yet';

const onTopWhereTheListMeetsCardB = (drawing: Locator): Promise<OnTop> => drawing.evaluate((shown): OnTop => {
  shown.scrollIntoView({block: 'center'});
  const listed = shown.querySelector('ul');
  const card = [...shown.children].find(child => child.textContent?.trim() === 'Card B · z-index: 1');
  if (!listed || !card) return 'not drawn yet';
  const [listBox, cardBox] = [listed.getBoundingClientRect(), card.getBoundingClientRect()];
  const hit = document.elementFromPoint(
    (Math.max(listBox.left, cardBox.left) + Math.min(listBox.right, cardBox.right)) / 2,
    (Math.max(listBox.top, cardBox.top) + Math.min(listBox.bottom, cardBox.bottom)) / 2);
  return listed.contains(hit) ? 'the list' : card.contains(hit) ? 'card B' : 'neither';
});

const markedRulesIn = (css: Locator): Promise<string[]> =>
  css.evaluate(sample => [...sample.querySelectorAll('mark')].map(marked => marked.textContent?.trim() ?? ''));

export const drawingReads = {onTopWhereTheListMeetsCardB, markedRulesIn};
