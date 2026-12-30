import {screen} from '@testing-library/react';

const sizeLine = /^Eight parts$/;

export const zIndexTab = {
  opening: (): Promise<HTMLElement> => screen.findByText(/^A z-index moves a box/),
  afterThePile: (): Promise<HTMLElement> => screen.findByText(/^The pile is one stacking context\./),
  byTheEnd: (): Promise<HTMLElement> => screen.findByText(/^By the end you can say/),
  size: (): Promise<HTMLElement> => screen.findByText(sizeLine),
  place: (): Promise<HTMLElement> => screen.findByText(/part \d+ of \d+/)
};
