import {within} from '@testing-library/react';

const cssSamples = (exhibit: HTMLElement): HTMLElement[] => within(exhibit).getAllByRole('figure')
  .filter(sample => (sample.textContent ?? '').startsWith('CSS'));

const markedLines = (sample: HTMLElement): string[] =>
  within(sample).queryAllByRole('mark').map(({textContent}) => (textContent ?? '').trim());

const whatTheListDid = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('status', {name: 'what the list did'});

type ExhibitReads = {
  cssSamples: typeof cssSamples;
  markedLines: typeof markedLines;
  whatTheListDid: typeof whatTheListDid;
};

export const exhibitReads: ExhibitReads = {cssSamples, markedLines, whatTheListDid};
