import {within} from '@testing-library/react';

const cssSamples = (exhibit: HTMLElement): HTMLElement[] => within(exhibit).getAllByRole('figure')
  .filter(sample => (sample.textContent ?? '').startsWith('CSS'));

const markedLines = (sample: HTMLElement): string[] =>
  within(sample).queryAllByRole('mark').map(({textContent}) => (textContent ?? '').trim());

const cssLines = (exhibit: HTMLElement): string[] => {
  const [css] = cssSamples(exhibit);
  return (within(css).getByRole('code').textContent ?? '').split('\n').map(line => line.trim()).filter(Boolean);
};

const whatTheListDid = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('status', {name: 'what the list did'});

type ExhibitReads = {
  cssSamples: typeof cssSamples;
  markedLines: typeof markedLines;
  cssLines: typeof cssLines;
  whatTheListDid: typeof whatTheListDid;
};

export const exhibitReads: ExhibitReads = {cssSamples, markedLines, cssLines, whatTheListDid};
