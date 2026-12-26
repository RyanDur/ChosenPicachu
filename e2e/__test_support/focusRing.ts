import type {Locator} from '@playwright/test';

const shownOn = (control: Locator): Promise<boolean> => control.evaluate(element => element.matches(':focus-visible'));

export const focusRing = {shownOn};
