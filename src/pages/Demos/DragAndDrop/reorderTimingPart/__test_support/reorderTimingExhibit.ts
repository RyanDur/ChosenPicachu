import {dragExhibit} from '../../__test_support/dragExhibit';

type ResultLabel = 'The payload during the drag:';

const {choose, ...exhibit} = dragExhibit<'on the drop' | 'as we hover', ResultLabel>({
  part: 'Making room: as we hover, or on the drop',
  exhibit: 'The list that makes room',
  verdict: 'what the list does as we drag',
  how: 'how the list makes room'
});

export const reorderTimingExhibit = {...exhibit, theList: choose};
