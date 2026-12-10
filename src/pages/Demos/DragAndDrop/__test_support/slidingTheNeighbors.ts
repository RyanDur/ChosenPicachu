import {dragExhibit} from './drag-exhibit';

type Result = 'The item we lifted:' | 'For a reader who asks for less motion:' | 'From the keyboard:';

const {choose, ...exhibit} = dragExhibit<'jumps there' | 'slides there', Result>({
  part: 'Sliding the neighbors',
  exhibit: 'The neighbor that slides',
  verdict: 'what the crossed neighbor does',
  how: 'how the crossed neighbor moves'
});

export const slidingTheNeighbors = {...exhibit, anItemThatChangesPlace: choose};
