import {maybe} from '@ryandur/sand';
import {Measure, Tick} from '@components/market/lookbacks';

const directionWord = (cell: HTMLTableCellElement, direction: Tick): HTMLSpanElement => {
  const word = cell.ownerDocument.createElement('span');
  word.className = 'off-screen';
  word.textContent = direction;
  return word;
};

const write = (cell: HTMLTableCellElement, {display, ticked}: Measure): void => {
  if (cell.firstChild?.textContent === display && cell.dataset.ticked === ticked) return;
  maybe(ticked).either(
    direction => {
      cell.replaceChildren(display, ' ', directionWord(cell, direction));
      cell.dataset.ticked = direction;
    },
    () => {
      cell.replaceChildren(display);
      cell.removeAttribute('data-ticked');
    });
};

export const numberCell = {write};
