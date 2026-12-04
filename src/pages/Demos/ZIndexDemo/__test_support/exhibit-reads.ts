import {within} from '@testing-library/react';

type SampleLabel = 'HTML' | 'CSS' | 'TS';

const samplesLabeled = (exhibit: HTMLElement, label: SampleLabel): HTMLElement[] => within(exhibit).getAllByRole('figure')
  .filter(sample => (sample.textContent ?? '').startsWith(label));

const cssSamples = (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'CSS');

const htmlSamples = (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'HTML');

const scriptSamples = (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'TS');

const marksIn = (samples: HTMLElement[]): HTMLElement[] => samples.flatMap(sample => within(sample).queryAllByRole('mark'));

const markedLines = (sample: HTMLElement): string[] =>
  within(sample).queryAllByRole('mark').map(({textContent}) => (textContent ?? '').trim());

const whatTheListDid = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('status', {name: 'what the list did'});

type ExhibitReads = {
  cssSamples: typeof cssSamples;
  htmlSamples: typeof htmlSamples;
  scriptSamples: typeof scriptSamples;
  marksIn: typeof marksIn;
  markedLines: typeof markedLines;
  whatTheListDid: typeof whatTheListDid;
};

export const exhibitReads: ExhibitReads = {
  cssSamples, htmlSamples, scriptSamples, marksIn, markedLines, whatTheListDid
};
