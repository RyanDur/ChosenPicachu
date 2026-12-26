import {HeaderSize} from './measures';

const pixels = (length: string): number => parseFloat(length) || 0;

const header = (own: Element): HeaderSize => {
  const {paddingInlineStart, paddingInlineEnd, borderInlineStartWidth, borderInlineEndWidth} = getComputedStyle(own);
  const borders = pixels(borderInlineStartWidth) + pixels(borderInlineEndWidth);
  return {
    width: own.getBoundingClientRect().width,
    padded: pixels(paddingInlineStart) + pixels(paddingInlineEnd) + borders,
    borders
  };
};

const width = (own: Element): number => own.getBoundingClientRect().width;

const nameWidth = (own: Element): number => own.scrollWidth;

export const ownSizes = {header, width, nameWidth};
