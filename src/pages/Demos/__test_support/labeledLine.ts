import {within} from '@testing-library/react';

const labeled = (label: string) => (_: string, line: Element | null): boolean =>
  line?.firstElementChild?.textContent === label;

export const labeledLine = (region: HTMLElement, label: string): HTMLElement =>
  within(region).getByText(labeled(label));

export const labeledLineIfShown = (region: HTMLElement, label: string): HTMLElement | null =>
  within(region).queryByText(labeled(label));

export const labeledLineOnceShown = (region: HTMLElement, label: string): Promise<HTMLElement> =>
  within(region).findByText(labeled(label));
