import {within} from '@testing-library/react';
import {not} from '@ryandur/sand';

type SampleLabel = 'HTML' | 'CSS' | 'TS';

const samplesLabeled = (exhibit: HTMLElement, label: SampleLabel): HTMLElement[] => within(exhibit).getAllByRole('figure')
  .filter(sample => (sample.textContent ?? '').startsWith(label));

const marksIn = (samples: HTMLElement[]): HTMLElement[] => {
  if (not(samples.length)) throw new Error('no sample to read marks in');
  return samples.flatMap(sample => within(sample).queryAllByRole('mark'));
};

export const exhibitSamples = {
  cssSamples: (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'CSS'),
  htmlSamples: (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'HTML'),
  scriptSamples: (exhibit: HTMLElement): HTMLElement[] => samplesLabeled(exhibit, 'TS'),
  marksIn,
  markedWords: (marks: HTMLElement[]): string[] => marks.map(({textContent}) => (textContent ?? '').trim())
};
