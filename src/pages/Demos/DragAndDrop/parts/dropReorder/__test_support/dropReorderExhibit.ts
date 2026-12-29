import {dragExhibit} from '../../../__test_support/dragExhibit';

export const dropReorderExhibit = dragExhibit<'is ignored' | 'moves the item',
  'On an iPhone:' | 'When we can read it:' | 'From the keyboard:'>({
  part: 'The order changes',
  exhibit: 'The drop that moves an item',
  verdict: 'what the drop does',
  how: 'how the list treats the drop'
});
