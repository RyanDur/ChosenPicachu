import type {Locator} from '@playwright/test';

type Point = {x: number; y: number};

// a carry that runs past the edge of the view scrolls the page under the pointer, which no hand can do
const centeredInView = (grip: Locator): Promise<void> =>
  grip.evaluate(element => element.scrollIntoView({block: 'center', inline: 'center'}));

const nameWithin = (header: Locator): Promise<Point> => header.evaluate(cell => {
  const words = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT, {acceptNode: text => (text.textContent ?? '').trim() === '' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT}).nextNode();
  const range = document.createRange();
  range.selectNodeContents(words ?? cell);
  const word = range.getBoundingClientRect();
  const box = cell.getBoundingClientRect();
  return {x: word.x - box.x + word.width / 2, y: word.y - box.y + word.height / 2};
});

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

// a step taken while the neighbor still slides is refused by design, and nothing on the page says the slide is over
const stillSliding = (items: Locator): Promise<number> =>
  items.evaluateAll(cards => cards.flatMap(card => card.getAnimations()).length);

export const dragReads = {centeredInView, nameWithin, selectedText, stillSliding, moveReport: {listenTo, whatWasSaid}};
