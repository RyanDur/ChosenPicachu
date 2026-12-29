import {dragExhibit} from '../../../__test_support/dragExhibit';

type Result = 'Why it fades and does not go:';

const {choose, ...exhibit} = dragExhibit<'stays' | 'fades', Result>({
  part: 'The item left behind: keep it or hide it',
  exhibit: 'The item we lifted',
  verdict: 'what the lifted item does',
  how: 'how the lifted item looks'
});

export const dragSourceExhibit = {...exhibit, theItem: choose};
