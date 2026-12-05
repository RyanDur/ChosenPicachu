import {fireEvent, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {exhibitSamples} from '@pages/Demos/__test_support';

const reading = (payload: string) => ({dataTransfer: {setData: () => undefined, getData: () => payload}});

const overAt = (clientX: number, payload: string): MouseEvent =>
  Object.assign(new MouseEvent('dragover', {bubbles: true, cancelable: true, clientX}), reading(payload));

type Names = {
  readonly part: string;
  readonly exhibit: string;
  readonly verdict: string;
  readonly how: string;
};

export const dragExhibit = <Choice extends string, Result extends string>({part, exhibit, verdict, how}: Names) => {
  const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: part});
  const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: exhibit});
  const paragraphsStarting = async (start: string): Promise<HTMLElement[]> => within(await theExhibit())
    .getAllByRole('paragraph').filter(({textContent}) => (textContent ?? '').startsWith(start));
  const paragraphStarting = async (start: string): Promise<HTMLElement> => (await paragraphsStarting(start))[0];
  const theItems = async (): Promise<HTMLElement[]> =>
    within(within(await theExhibit()).getByRole('figure', {name: /^The window/})).getAllByRole('listitem');
  const itemNamed = async (name: string): Promise<HTMLElement> =>
    (await theItems()).filter(({textContent}) => textContent === name)[0];
  const theList = async (): Promise<HTMLElement> =>
    within(within(await theExhibit()).getByRole('figure', {name: /^The window/})).getByRole('list');

  return {
    place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
    exhibitIn: async (): Promise<HTMLElement | null> => within(await thePart()).queryByRole('region', {name: exhibit}),
    choose: async (choice: Choice): Promise<void> =>
      userEvent.click(within(await theExhibit()).getByRole('radio', {name: choice})),
    chosen: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('radio', {checked: true}),
    verdict: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('status', {name: verdict}),
    how: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('status', {name: how}),
    resultLine: async (label: Result): Promise<HTMLElement | null> =>
      within(await theExhibit()).queryByRole('status', {name: label}),
    eventsSent: (): Promise<HTMLElement> => paragraphStarting('Events the browser sent'),
    paragraphsStarting,
    marksInTheScript: async (): Promise<HTMLElement[]> =>
      exhibitSamples.marksIn(exhibitSamples.script(await theExhibit())),
    workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
    follow: async (name: string): Promise<void> =>
      userEvent.click(within(await theExhibit()).getByRole('link', {name})),
    foot: (): Promise<HTMLElement> => paragraphStarting(`${exhibit}.`),
    order: async (): Promise<string[]> => (await theItems()).map(({textContent}) => textContent ?? ''),
    dropOnto: async (lifted: string, onto: string, payloadReads = lifted): Promise<void> => {
      fireEvent.dragStart(await itemNamed(lifted), reading(payloadReads));
      fireEvent.dragOver(await itemNamed(onto), reading(payloadReads));
      fireEvent.drop(await itemNamed(onto), reading(payloadReads));
      fireEvent.dragEnd(await itemNamed(lifted), reading(payloadReads));
    },
    carryPast: async (lifted: string, ...neighbors: string[]): Promise<void> => {
      fireEvent.dragStart(await itemNamed(lifted), reading(lifted));
      for (const neighbor of neighbors) {
        fireEvent(await itemNamed(neighbor), overAt(1, lifted));
      }
    },
    letGoInTheList: async (lifted: string): Promise<void> => {
      fireEvent.dragOver(await theList(), reading(lifted));
      fireEvent.drop(await theList(), reading(lifted));
      fireEvent.dragEnd(await itemNamed(lifted), reading(lifted));
    }
  };
};
