import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {announcements} from '@__test_support/announcements';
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
  const partRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: part});
  const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: exhibit});
  const paragraphStarting = async (start: string): Promise<HTMLElement> => within(await exhibitRegion())
    .getAllByRole('paragraph').filter(({textContent}) => (textContent ?? '').startsWith(start))[0];

  return {
    place: async (): Promise<HTMLElement> => within(await partRegion()).getByText(/^Drag sort · part \d+ of \d+$/),
    inItsPart: async (): Promise<HTMLElement | null> => within(await partRegion()).queryByRole('region', {name: exhibit}),
    choose: async (choice: Choice): Promise<void> =>
      userEvent.click(within(await exhibitRegion()).getByRole('radio', {name: choice})),
    chosen: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('radio', {checked: true}),
    verdict: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('status', {name: verdict}),
    how: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('status', {name: how}),
    announcesLine: async (label: ResultLabel): Promise<boolean> =>
      announcements.include(labeledLines.shown(await exhibitRegion(), label)),
    resultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
      labeledLines.ifShown(await exhibitRegion(), label),
    eventsSent: (): Promise<HTMLElement> => paragraphStarting('Events the browser sent'),
    marksInScript: async (): Promise<HTMLElement[]> =>
      exhibitSamples.marksIn(exhibitSamples.script(await exhibitRegion())),
    workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await exhibitRegion()),
    listingsRead: async (): Promise<string[]> => listings.readingOrder(await exhibitRegion()),
    workingCodeNote: async (): Promise<HTMLElement | null> =>
      within(await exhibitRegion()).queryByText(/^The working code on the site:/),
    follow: async (name: string): Promise<void> =>
      userEvent.click(within(await exhibitRegion()).getByRole('link', {name})),
    foot: (): Promise<HTMLElement> => paragraphStarting(`${exhibit}.`)
  };
};
