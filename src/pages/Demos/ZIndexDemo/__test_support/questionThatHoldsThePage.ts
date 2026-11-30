import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

type Way = 'command="show-modal"' | 'show()';

type ResultLabel = 'Where we meet it:' | 'Tab order:' | 'Closing:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The question that holds the page'});

const wayPill = async (way: Way): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Open the dialog with'})).getByRole('radio', {name: way});

const samplesLabeled = async (label: 'HTML' | 'TS'): Promise<HTMLElement[]> =>
  within(await exhibitRegion()).getAllByRole('figure').filter(sample => (sample.textContent ?? '').startsWith(label));

export const questionThatHoldsThePage = {
  wayPill,
  opensWith: async (way: Way): Promise<void> => userEvent.click(await wayPill(way)),
  whatTheDialogDid: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the dialog did'}),
  howTheWayWorks: async (): Promise<Element | null> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the dialog did'}).nextElementSibling,
  resultLine: async (label: ResultLabel): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: label}),
  paragraphOpening: async (opening: string): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByText((_, element) =>
      element?.tagName === 'P' && (element.textContent ?? '').startsWith(opening)),
  markedScript: async (): Promise<string[]> => (await samplesLabeled('TS')).flatMap(exhibitReads.markedLines),
  markedMarkup: async (): Promise<string[]> => (await samplesLabeled('HTML')).flatMap(exhibitReads.markedLines),
  scriptSamples: (): Promise<HTMLElement[]> => samplesLabeled('TS'),
  markup: async (): Promise<string> => (await samplesLabeled('HTML')).map(({textContent}) => textContent ?? '').join('\n')
};
