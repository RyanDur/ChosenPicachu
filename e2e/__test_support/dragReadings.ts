import type {Locator} from '@playwright/test';
import {slideLook} from '../../src/pages/Demos/DragAndDrop/itemSlide/slideLook';

const slidingItemSelector = `:has(.${slideLook.first}, .${slideLook.again})`;

// a carry that runs past the edge of the view scrolls the page under the pointer, which no hand can do, and a finger's
// tap lands below its target's center, where the view's edge or a stuck bar can be
const centeredInView = (aimedAt: Locator): Promise<void> =>
  aimedAt.evaluate(element => element.scrollIntoView({block: 'center', inline: 'center'}));

const selectedText = (table: Locator): Promise<string> =>
  table.evaluate(element => element.ownerDocument.getSelection()?.toString() ?? '');

const listenTo = (report: Locator): Promise<void> => report.evaluate(element => {
  const texts: string[] = [];
  new MutationObserver(() => texts.push(element.textContent ?? '')).observe(element, {childList: true, characterData: true, subtree: true});
  Reflect.set(globalThis, 'moveReportSaid', texts);
});

const said = (report: Locator): Promise<unknown[]> => report.evaluate(() => {
  const texts: unknown = Reflect.get(globalThis, 'moveReportSaid');
  return Array.isArray(texts) ? texts.filter(text => text !== '') : [];
});

const stillSliding = (items: Locator): Promise<number> =>
  items.evaluateAll(cards => cards.flatMap(card => card.getAnimations()).length);

const itemsAtRest = (list: Locator): Promise<boolean> =>
  list.evaluate((holder, sliding) => !holder.matches(sliding), slidingItemSelector);

// Safari on an iPhone drops a drag that carries nothing, and Playwright can't drag there
const listenForDrop = (pageElement: Locator): Promise<void> => pageElement.evaluate(element => {
  Reflect.deleteProperty(globalThis, 'wordsDropped');
  element.ownerDocument.addEventListener('drop',
    ({dataTransfer}) => Reflect.set(globalThis, 'wordsDropped', dataTransfer?.getData('text/plain')),
    {capture: true, once: true});
});

const wordsDropped = (pageElement: Locator): Promise<unknown> =>
  pageElement.evaluate(() => Reflect.get(globalThis, 'wordsDropped'));

export const dragReadings = {
  centeredInView, selectedText, stillSliding, itemsAtRest,
  moveReport: {listenTo, said},
  drop: {listenFor: listenForDrop, words: wordsDropped}
};
