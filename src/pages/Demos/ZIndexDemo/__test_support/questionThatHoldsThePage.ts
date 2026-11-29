import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

type Way = 'show()' | 'showModal()';

type ResultLabel = 'Where we meet it:' | 'Tab order:' | 'Closing:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The question that holds the page'});

const wayPill = async (way: Way): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Open the dialog with'})).getByRole('radio', {name: way});

export const questionThatHoldsThePage = {
  wayPill,
  opensWith: async (way: Way): Promise<void> => userEvent.click(await wayPill(way)),
  whatTheDialogDid: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the dialog did'}),
  resultLine: async (label: ResultLabel): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: label}),
  paragraphOpening: async (opening: string): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByText((_, element) =>
      element?.tagName === 'P' && (element.textContent ?? '').startsWith(opening)),
  markedScript: async (): Promise<string[]> => {
    const script = within(await exhibitRegion()).getAllByRole('figure')
      .filter(sample => (sample.textContent ?? '').startsWith('TS'));
    return script.flatMap(exhibitReads.markedLines);
  }
};
