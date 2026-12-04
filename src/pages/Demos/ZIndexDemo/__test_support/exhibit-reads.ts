import {within} from '@testing-library/react';
import {not} from '@ryandur/sand';

type SampleLabel = 'HTML' | 'CSS' | 'TS';

const samplesLabeled = (exhibit: HTMLElement, label: SampleLabel): HTMLElement[] => within(exhibit).getAllByRole('figure')
  .filter(sample => (sample.textContent ?? '').startsWith(label));

const cssSamples = (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'CSS');

const htmlSamples = (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'HTML');

const scriptSamples = (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'TS');

const marksIn = (samples: HTMLElement[]): HTMLElement[] => {
  if (not(samples.length)) throw new Error('no sample to read marks in');
  return samples.flatMap(sample => within(sample).queryAllByRole('mark'));
};

const markedWords = (marks: HTMLElement[]): string[] => marks.map(({textContent}) => (textContent ?? '').trim());

const whatTheListDid = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('status', {name: 'what the list did'});

type ExhibitReads = {
  cssSamples: typeof cssSamples;
  htmlSamples: typeof htmlSamples;
  scriptSamples: typeof scriptSamples;
  marksIn: typeof marksIn;
  markedWords: typeof markedWords;
  whatTheListDid: typeof whatTheListDid;
};

export const exhibitReads: ExhibitReads = {
  cssSamples, htmlSamples, scriptSamples, marksIn, markedWords, whatTheListDid
};
