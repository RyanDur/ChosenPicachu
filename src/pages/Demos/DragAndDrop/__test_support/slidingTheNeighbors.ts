import {screen, within} from '@testing-library/react';
import {dragExhibit} from './drag-exhibit';

type Result = 'The item we lifted:' | 'For a reader who asks for less motion:' | 'From the keyboard:';

type Choice = 'as we hover' | 'on the drop' | 'jumps there' | 'slides there';

type Group = 'The list makes room' | 'An item that changes place';

const {choose, chosen: _oneGroupOnly, ...exhibit} = dragExhibit<Choice, Result>({
  part: 'Sliding the neighbors',
  exhibit: 'The neighbor that slides',
  verdict: 'what the crossed neighbor does',
  how: 'how the crossed neighbor moves'
});

const chosenIn = async (group: Group): Promise<HTMLElement> =>
  within(within(await screen.findByRole('region', {name: 'The neighbor that slides'})).getByRole('group', {name: group}))
    .getByRole('radio', {checked: true});

export const slidingTheNeighbors = {...exhibit, choose, chosenIn};
