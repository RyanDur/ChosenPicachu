import {HeaderSize} from '../model';

const pixels = (length: string): number => parseFloat(length) || 0;

const header = (cell: Element): HeaderSize => {
  const {paddingInlineStart, paddingInlineEnd, borderInlineStartWidth, borderInlineEndWidth} = getComputedStyle(cell);
  const borders = pixels(borderInlineStartWidth) + pixels(borderInlineEndWidth);
  return {
    width: cell.getBoundingClientRect().width,
    padded: pixels(paddingInlineStart) + pixels(paddingInlineEnd) + borders,
    borders
  };
};

const width = (control: Element): number => control.getBoundingClientRect().width;

const height = (part: Element): number => part.getBoundingClientRect().height;

const paddingBefore = (cell: Element): number => pixels(getComputedStyle(cell).paddingInlineStart);

export const ownSizes = {header, width, height, paddingBefore};
