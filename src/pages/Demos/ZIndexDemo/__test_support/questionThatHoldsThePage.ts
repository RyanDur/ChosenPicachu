import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitSamples} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/Recipe/__test_support';

type Way = 'show-modal' | 'show()';

type ResultLabel = 'Where we meet it:' | 'Tab order:' | 'Closing:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The question that holds the page'});

const scriptSamples = async (): Promise<HTMLElement[]> => exhibitSamples.script(await exhibitRegion());

const wayPill = async (way: Way): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Open the dialog with'})).getByRole('radio', {name: way});

export const questionThatHoldsThePage = {
  wayPill,
  asks: async (): Promise<void> =>
    userEvent.click(within(await exhibitRegion()).getByRole('button', {name: 'Delete card'})),
  questionIfOpen: async (): Promise<HTMLElement | null> =>
    within(await exhibitRegion()).queryByRole('dialog', {name: 'Delete this card?'}),
  listingsRead: async (): Promise<string[]> => listings.readingOrder(await exhibitRegion()),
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
    const samples = [...exhibitSamples.html(region), ...exhibitSamples.script(region)];
    return exhibitSamples.markedWords(exhibitSamples.marksIn(samples));
  }
};
