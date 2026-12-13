import {within} from '@testing-library/react';

const labeled = (label: string) => (_: string, line: Element | null): boolean =>
  line?.firstElementChild?.textContent === label;

export const labeledLines = {
  shown: (region: HTMLElement, label: string): HTMLElement => within(region).getByText(labeled(label)),
  ifShown: (region: HTMLElement, label: string): HTMLElement | null => within(region).queryByText(labeled(label)),
  onceShown: (region: HTMLElement, label: string): Promise<HTMLElement> => within(region).findByText(labeled(label))
};
