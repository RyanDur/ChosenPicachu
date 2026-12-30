import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {dragExhibit} from '../../__test_support/dragExhibit';

type ResultLabel = 'What a screen reader hears:' | 'The grip and the pointer:';

const exhibitName = 'The grip that takes the keys';

const {choose: _noChoices, chosen: _noChoice, ...exhibit} = dragExhibit<never, ResultLabel>({
  part: 'The same moves from the keyboard',
  exhibit: exhibitName,
  verdict: 'what the keys do',
  how: 'how a key moves an item'
});

const exhibitRegion = async (): Promise<HTMLElement> => screen.findByRole('region', {name: exhibitName});

const grip = async (item: string): Promise<HTMLElement> =>
  within(await exhibitRegion()).findByRole('button', {name: `grip for ${item}`});

export const keyboardReorderExhibit = {
  ...exhibit,
  grip,
  figureCaptioned: async (caption: string): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('figure', {name: caption}),
  seats: async (): Promise<string[]> =>
    within(await exhibitRegion()).getAllByRole('listitem').map(({textContent}) => textContent ?? ''),
  heard: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('status', {name: 'What a screen reader hears'}),
  press: async (item: string, key: '{ArrowLeft}' | '{ArrowRight}'): Promise<void> => {
    (await grip(item)).focus();
    await userEvent.keyboard(key);
  }
};
