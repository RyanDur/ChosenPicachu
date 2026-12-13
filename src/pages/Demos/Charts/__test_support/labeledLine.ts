import {within} from '@testing-library/react';

export const labeledLine = (region: HTMLElement, label: string): HTMLElement =>
  within(region).getByText((_, line) => line?.firstElementChild?.textContent === label);
