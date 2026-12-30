import type {Locator} from '@playwright/test';

const roundCornerInsetPixels = 10;

export const isUncovered = (locator: Locator): Promise<boolean> => locator.evaluate((element, inset) => {
  const {left, top, right, bottom} = element.getBoundingClientRect();
  const points = [
    [left + inset, top + inset], [right - inset, top + inset],
    [left + inset, bottom - inset], [right - inset, bottom - inset],
    [(left + right) / 2, (top + bottom) / 2]
  ];
  return points.every(([x, y]) => element.contains(document.elementFromPoint(x, y)));
}, roundCornerInsetPixels);
