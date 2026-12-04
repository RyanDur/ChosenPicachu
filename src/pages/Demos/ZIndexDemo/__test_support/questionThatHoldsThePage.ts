import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

type Way = 'command="show-modal"' | 'show()';

type ResultLabel = 'Where we meet it:' | 'Tab order:' | 'Closing:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The question that holds the page'});

const scriptSamples = async (): Promise<HTMLElement[]> => exhibitReads.scriptSamples(await exhibitRegion());

const wayPill = async (way: Way): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Open the dialog with'})).getByRole('radio', {name: way});

export const questionThatHoldsThePage = {
  wayPill,
  opensWith: async (way: Way): Promise<void> => userEvent.click(await wayPill(way)),
  whatTheDialogDid: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the dialog did'}),
  howTheWayWorks: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'how the way works'}),
  resultLine: async (label: ResultLabel): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: label}),
  scriptSamples,
  markedWords: async (): Promise<string[]> => {
    const region = await exhibitRegion();
    const samples = [...exhibitReads.htmlSamples(region), ...exhibitReads.scriptSamples(region)];
    return exhibitReads.markedWords(exhibitReads.marksIn(samples));
  }
};
