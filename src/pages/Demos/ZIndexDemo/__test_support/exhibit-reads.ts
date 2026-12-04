import {within} from '@testing-library/react';

const whatTheListDid = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('status', {name: 'what the list did'});

export const exhibitReads = {whatTheListDid};
