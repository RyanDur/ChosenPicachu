import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {exhibitSamples, labeledLines} from '@pages/Demos/__test_support';

type ExhibitNames = {
  readonly part: string;
  readonly exhibit: string;
  readonly verdict: string;
  readonly how: string;
};

export const dragExhibit = <Choice extends string, ResultLabel extends string>(
  {part, exhibit, verdict, how}: ExhibitNames
) => {
  const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: part});
  const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: exhibit});
  const paragraphStarting = async (start: string): Promise<HTMLElement> => within(await theExhibit())
    .getAllByRole('paragraph').filter(({textContent}) => (textContent ?? '').startsWith(start))[0];

  return {
    place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
    inItsPart: async (): Promise<HTMLElement | null> => within(await thePart()).queryByRole('region', {name: exhibit}),
    choose: async (choice: Choice): Promise<void> =>
      userEvent.click(within(await theExhibit()).getByRole('radio', {name: choice})),
    chosen: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('radio', {checked: true}),
    verdict: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('status', {name: verdict}),
    how: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('status', {name: how}),
    resultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
      labeledLines.ifShown(await theExhibit(), label),
    eventsSent: (): Promise<HTMLElement> => paragraphStarting('Events the browser sent'),
    marksInTheScript: async (): Promise<HTMLElement[]> =>
      exhibitSamples.marksIn(exhibitSamples.script(await theExhibit())),
    workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
    listingsRead: async (): Promise<string[]> => listings.readingOrder(await theExhibit()),
    workingCodeNote: async (): Promise<HTMLElement | null> =>
      within(await theExhibit()).queryByText(/^The working code on the site:/),
    follow: async (name: string): Promise<void> =>
      userEvent.click(within(await theExhibit()).getByRole('link', {name})),
    foot: (): Promise<HTMLElement> => paragraphStarting(`${exhibit}.`)
  };
};
