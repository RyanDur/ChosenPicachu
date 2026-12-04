import {fireEvent, screen, within} from '@testing-library/react';
import {dragExhibit} from './drag-exhibit';

type Result = 'The payload during the drag:' | 'From the keyboard:';

const {choose, ...exhibit} = dragExhibit<'on the drop' | 'as we hover', Result>({
  part: 'Making room: as we hover, or on the drop',
  exhibit: 'The list that makes room',
  verdict: 'what the list does as we drag',
  how: 'how the list makes room'
});

const theItems = async (): Promise<HTMLElement[]> => within(
  within(await screen.findByRole('region', {name: 'The list that makes room'})).getByRole('figure', {name: /^The window/})
).getAllByRole('listitem');

const itemNamed = async (name: string): Promise<HTMLElement> =>
  (await theItems()).filter(({textContent}) => textContent === name)[0];

const reading = (payload: string) => ({dataTransfer: {setData: () => undefined, getData: () => payload}});

const dropOnto = async (lifted: string, onto: string, payloadReads = lifted): Promise<void> => {
  fireEvent.dragStart(await itemNamed(lifted), reading(payloadReads));
  fireEvent.dragOver(await itemNamed(onto), reading(payloadReads));
  fireEvent.drop(await itemNamed(onto), reading(payloadReads));
  fireEvent.dragEnd(await itemNamed(lifted), reading(payloadReads));
};

const order = async (): Promise<string[]> => (await theItems()).map(({textContent}) => textContent ?? '');

export const makingRoom = {...exhibit, theList: choose, dropOnto, order};
