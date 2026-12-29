import {dragExhibit} from '../../../__test_support/dragExhibit';

const {choose, ...exhibit} = dragExhibit<'is ignored' | 'moves the item', 'When we can read it:' | 'From the keyboard:'>({
  part: 'The order changes',
  exhibit: 'The drop that moves an item',
  verdict: 'what the drop does',
  how: 'how the list treats the drop'
});

export const dropReorderExhibit = {...exhibit, theDrop: choose};
