import {screen, within} from '@testing-library/react';
import {dragExhibit} from '../../__test_support/dragExhibit';

type ResultLabel = 'The item we lifted:' | 'For a reader who asks for less motion:';

type Choice = 'as we hover' | 'on the drop' | 'jumps there' | 'slides there';

type Group = 'The list makes room' | 'An item that changes place';

const {choose, chosen: _oneGroupOnly, ...exhibit} = dragExhibit<Choice, ResultLabel>({
  part: 'Sliding the neighbors',
  exhibit: 'The neighbor that slides',
  verdict: 'what the moved items do',
  how: 'how the moved items move'
});

const chosenIn = async (group: Group): Promise<HTMLElement> =>
  within(within(await screen.findByRole('region', {name: 'The neighbor that slides'})).getByRole('group', {name: group}))
    .getByRole('radio', {checked: true});

export const reorderAnimationExhibit = {...exhibit, choose, chosenIn};
