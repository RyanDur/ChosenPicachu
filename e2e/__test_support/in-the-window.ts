import type {Locator} from '@playwright/test';

const centered = (shown: Locator): Promise<boolean> => shown.evaluate(element => {
  const {left, right, top, bottom} = element.getBoundingClientRect();
  const {clientWidth, clientHeight} = document.documentElement;
  const offCenter = (low: number, high: number, length: number): number => Math.abs((low + high) / 2 - length / 2);
  return offCenter(left, right, clientWidth) <= 1 && offCenter(top, bottom, clientHeight) <= 1;
});

type InTheWindow = {centered: typeof centered};

export const inTheWindow: InTheWindow = {centered};
