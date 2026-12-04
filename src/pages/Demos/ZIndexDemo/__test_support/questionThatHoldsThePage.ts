import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type Way = 'command="show-modal"' | 'show()';

type ResultLabel = 'Where we meet it:' | 'Tab order:' | 'Closing:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The question that holds the page'});

const scriptSamples = async (): Promise<HTMLElement[]> =>
  within(await exhibitRegion()).getAllByRole('figure').filter(sample => (sample.textContent ?? '').startsWith('TS'));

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
  scriptSamples
};
