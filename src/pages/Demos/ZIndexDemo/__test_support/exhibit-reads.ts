import {within} from '@testing-library/react';
import {exhibitSamples} from '@pages/Demos/__test_support';

const whatTheListDid = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('status', {name: 'what the list did'});

export const exhibitReads = {
  cssSamples: exhibitSamples.css,
  htmlSamples: exhibitSamples.html,
  scriptSamples: exhibitSamples.script,
  marksIn: exhibitSamples.marksIn,
  markedWords: exhibitSamples.markedWords,
  whatTheListDid
};
