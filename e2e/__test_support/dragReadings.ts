import type {Locator} from '@playwright/test';
import {slideClasses} from '../../src/pages/Demos/DragAndDrop/itemSlide/slideClasses';

const holdsASlidingItem = `:has(.${slideClasses.first}, .${slideClasses.again})`;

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

const itemsAtRest = (list: Locator): Promise<boolean> =>
  list.evaluate((holder, sliding) => !holder.matches(sliding), holdsASlidingItem);

// Safari on an iPhone drops a drag that carries nothing, and Playwright can't drag there
const listenForTheDrop = (onThePage: Locator): Promise<void> => onThePage.evaluate(element => {
  Reflect.deleteProperty(globalThis, 'wordsDropped');
  element.ownerDocument.addEventListener('drop',
    ({dataTransfer}) => Reflect.set(globalThis, 'wordsDropped', dataTransfer?.getData('text/plain')),
    {capture: true, once: true});
});

const wordsDropped = (onThePage: Locator): Promise<unknown> =>
  onThePage.evaluate(() => Reflect.get(globalThis, 'wordsDropped'));

export const dragReadings = {
  centeredInView, selectedText, stillSliding, itemsAtRest,
  moveReport: {listenTo, whatWasSaid},
  drop: {listenFor: listenForTheDrop, words: wordsDropped}
};
