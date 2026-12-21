import type {Locator} from '@playwright/test';

// a carry that runs past the edge of the view scrolls the page under the pointer, which no hand can do, and a finger's
// tap lands below its target's center, where the view's edge or a stuck bar can be
const centeredInView = (aimedAt: Locator): Promise<void> =>
  aimedAt.evaluate(element => element.scrollIntoView({block: 'center', inline: 'center'}));

const selectedText = (table: Locator): Promise<string> =>
  table.evaluate(element => element.ownerDocument.getSelection()?.toString() ?? '');

const listenTo = (report: Locator): Promise<void> => report.evaluate(element => {
  const said: string[] = [];
  new MutationObserver(() => said.push(element.textContent ?? '')).observe(element, {childList: true, characterData: true, subtree: true});
  Reflect.set(globalThis, 'moveReportSaid', said);
});

const whatWasSaid = (report: Locator): Promise<unknown[]> => report.evaluate(() => {
  const said: unknown = Reflect.get(globalThis, 'moveReportSaid');
  return Array.isArray(said) ? said.filter(text => text !== '') : [];
});

const stillSliding = (items: Locator): Promise<number> =>
  items.evaluateAll(cards => cards.flatMap(card => card.getAnimations()).length);

export const dragReads = {centeredInView, selectedText, stillSliding, moveReport: {listenTo, whatWasSaid}};
